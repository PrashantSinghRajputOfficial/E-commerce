from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import Coupon
from .serializers import CouponSerializer, ApplyCouponSerializer
from apps.products.permissions import IsAdminOrReadOnly


class CouponListCreateView(generics.ListCreateAPIView):
    serializer_class = CouponSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        user = self.request.user
        # Admins see all coupons; customers only see public ones
        if user.is_authenticated and (user.is_staff or getattr(user, 'role', '') == 'admin'):
            return Coupon.objects.all().order_by('-created_at')
        return Coupon.objects.filter(is_active=True, is_public=True).order_by('-created_at')


class CouponDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [IsAdminOrReadOnly]


class ApplyCouponView(APIView):
    """POST /api/coupons/apply/ — validate and return discount amount."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ApplyCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data['code'].upper()
        order_total = serializer.validated_data['order_total']

        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            return Response({'error': 'Invalid coupon code'}, status=status.HTTP_404_NOT_FOUND)

        if not coupon.is_valid:
            return Response({'error': 'Coupon is expired or inactive'}, status=status.HTTP_400_BAD_REQUEST)

        if order_total < coupon.min_order_amount:
            return Response(
                {'error': f'Minimum order amount is ₹{coupon.min_order_amount}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        discount = coupon.calculate_discount(order_total)
        free_shipping = coupon.coupon_type == 'freeship'

        return Response({
            'code': coupon.code,
            'discount': discount,
            'free_shipping': free_shipping,
            'final_total': float(order_total) - float(discount),
        })
