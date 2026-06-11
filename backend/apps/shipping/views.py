from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import ShippingMethod
from .serializers import ShippingMethodSerializer, ShippingCostSerializer
from apps.products.permissions import IsAdminOrReadOnly


class ShippingMethodListView(generics.ListCreateAPIView):
    queryset = ShippingMethod.objects.all().order_by('-id')
    serializer_class = ShippingMethodSerializer
    permission_classes = [IsAdminOrReadOnly]


class ShippingMethodDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ShippingMethod.objects.all()
    serializer_class = ShippingMethodSerializer
    permission_classes = [IsAdminOrReadOnly]


class ShippingCostView(APIView):
    """POST /api/shipping/calculate/ — returns shipping cost for given order total."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ShippingCostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order_total = serializer.validated_data['order_total']
        method_id = serializer.validated_data['shipping_method_id']

        try:
            method = ShippingMethod.objects.get(id=method_id, is_active=True)
        except ShippingMethod.DoesNotExist:
            return Response({'error': 'Shipping method not found'}, status=404)

        cost = method.get_cost(order_total)
        return Response({
            'method': method.name,
            'carrier': method.carrier,
            'cost': cost,
            'estimated_days': f"{method.estimated_days_min}–{method.estimated_days_max} days",
        })
