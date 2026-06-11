from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import permission_classes as pc
from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
import uuid
from apps.orders.models import Order
from apps.products.models import Product
from apps.categories.models import Category
from django.conf import settings
from django.contrib.auth import get_user_model
from .models import VisitorSession

User = get_user_model()


def is_admin(user):
    return user.is_staff or getattr(user, 'role', '') == 'admin'


# ── Visitor Tracking ──────────────────────────────────────────────────────────

class TrackVisitorView(APIView):
    """
    POST /api/analytics/track/
    Call this from frontend on homepage / shop / product page visits.
    Deduplicates by session_id (sent as header X-Session-ID or auto-generated).
    No auth required — open endpoint.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        # Honour a client-provided session id, or generate a new one
        session_id = (
            request.headers.get('X-Session-ID') or
            request.data.get('session_id') or
            str(uuid.uuid4())
        )

        ip = self._get_ip(request)
        ua = request.META.get('HTTP_USER_AGENT', '')

        session, created = VisitorSession.objects.get_or_create(
            session_id=session_id,
            defaults={'ip_address': ip, 'user_agent': ua},
        )

        return Response({
            'session_id': session.session_id,
            'created': created,
        }, status=201 if created else 200)

    def _get_ip(self, request):
        x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded:
            return x_forwarded.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')


class VisitorAnalyticsView(APIView):
    """
    GET /api/analytics/visitors/
    Returns conversion rate metrics for admin KPI dashboard.
    Admin only.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admin only'}, status=403)

        total = VisitorSession.objects.count()
        converted = VisitorSession.objects.filter(is_converted=True).count()
        rate = round((converted / total) * 100, 2) if total > 0 else 0.0

        return Response({
            'total_visitors': total,
            'converted_visitors': converted,
            'conversion_rate': rate,        # e.g. 4.73  (percent)
        })


class DashboardKPIView(APIView):
    """GET /api/analytics/kpis/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admin only'}, status=403)

        now = timezone.now()
        this_month_start = now.replace(day=1, hour=0, minute=0, second=0)
        last_month_start = (this_month_start - timedelta(days=1)).replace(day=1)

        total_revenue = Order.objects.aggregate(t=Sum('total'))['t'] or 0
        this_month_rev = Order.objects.filter(
            created_at__gte=this_month_start
        ).aggregate(t=Sum('total'))['t'] or 0
        last_month_rev = Order.objects.filter(
            created_at__gte=last_month_start, created_at__lt=this_month_start
        ).aggregate(t=Sum('total'))['t'] or 1

        total_orders = Order.objects.count()
        this_month_orders = Order.objects.filter(created_at__gte=this_month_start).count()
        last_month_orders = Order.objects.filter(
            created_at__gte=last_month_start, created_at__lt=this_month_start
        ).count() or 1

        total_customers = User.objects.filter(role='customer').count()
        new_customers = User.objects.filter(
            date_joined__gte=this_month_start, role='customer'
        ).count()

        # ── Customer Intelligence Metrics ────────────────────────────────────
        from django.db.models import Count as DCount, Sum as DSum

        # Customers who have placed at least one order
        buyers = (
            Order.objects
            .values('user')
            .annotate(order_count=DCount('id'), total_spent=DSum('total'))
            .filter(user__role='customer')
        )
        buyer_count = buyers.count()

        # Active VIPs: customers with 2+ orders
        vip_count = buyers.filter(order_count__gte=2).count()

        # Avg Lifetime Value: total revenue / unique buyers
        if buyer_count > 0:
            total_rev_decimal = Order.objects.filter(
                user__role='customer'
            ).aggregate(t=DSum('total'))['t'] or 0
            avg_ltv = round(float(total_rev_decimal) / buyer_count, 2)
        else:
            avg_ltv = 0.0

        # Retention Rate: repeat buyers (>1 order) / all buyers × 100
        repeat_buyers = buyers.filter(order_count__gt=1).count()
        retention_rate = round(repeat_buyers / buyer_count * 100, 1) if buyer_count > 0 else 0.0

        total_visitors = VisitorSession.objects.count()
        converted_visitors = VisitorSession.objects.filter(is_converted=True).count()

        # Primary: unique customers who placed orders vs total registered customers
        unique_buyers = Order.objects.values('user').distinct().count()
        customer_conversion_rate = round(unique_buyers / total_customers * 100, 1) if total_customers else 0.0

        # Secondary: session-based rate (available once tracking accumulates)
        session_rate = round((converted_visitors / total_visitors) * 100, 2) if total_visitors > 0 else 0.0

        return Response({
            'revenue': {
                'total': total_revenue,
                'this_month': this_month_rev,
                'delta_pct': round((float(this_month_rev) - float(last_month_rev)) / float(last_month_rev) * 100, 1),
            },
            'orders': {
                'total': total_orders,
                'this_month': this_month_orders,
                'delta_pct': round((this_month_orders - last_month_orders) / last_month_orders * 100, 1),
            },
            'customers': {
                'total': total_customers,
                'new_this_month': new_customers,
                'vip_count': vip_count,
                'avg_ltv': avg_ltv,
                'retention_rate': retention_rate,
            },
            'conversion_rate': {
                'value': customer_conversion_rate,
                'unique_buyers': unique_buyers,
                'total_customers': total_customers,
                'session_rate': session_rate,
                'total_visitors': total_visitors,
                'converted_visitors': converted_visitors,
            },
        })


class MonthlyRevenueView(APIView):
    """GET /api/analytics/revenue/ — last 12 months chart data."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admin only'}, status=403)

        data = (
            Order.objects
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(revenue=Sum('total'), orders=Count('id'))
            .order_by('month')
        )
        return Response([
            {
                'month': d['month'].strftime('%b %Y'),
                'revenue': d['revenue'],
                'orders': d['orders'],
            }
            for d in data
        ])


class CategorySalesView(APIView):
    """GET /api/analytics/categories/ — sales by category."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admin only'}, status=403)

        from apps.orders.models import OrderItem
        data = (
            OrderItem.objects
            .values('product__category__name')
            .annotate(total=Sum('price'))
            .order_by('-total')
        )
        return Response([
            {'name': d['product__category__name'], 'value': d['total']}
            for d in data
        ])
