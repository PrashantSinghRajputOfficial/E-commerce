from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, extend_schema_view
from .models import Address
from .serializers import AddressSerializer


class AddressListCreateView(APIView):
    """
    GET  /api/addresses/  — list all addresses for the authenticated user
    POST /api/addresses/  — create a new address
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="List user addresses",
        responses={200: AddressSerializer(many=True)},
        tags=["Addresses"],
    )
    def get(self, request):
        addresses = Address.objects.filter(user=request.user)
        return Response(AddressSerializer(addresses, many=True).data)

    @extend_schema(
        summary="Create a new address",
        request=AddressSerializer,
        responses={201: AddressSerializer},
        tags=["Addresses"],
    )
    def post(self, request):
        serializer = AddressSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AddressDetailView(APIView):
    """
    GET    /api/addresses/{id}/  — retrieve a single address
    PUT    /api/addresses/{id}/  — full update
    PATCH  /api/addresses/{id}/  — partial update
    DELETE /api/addresses/{id}/  — delete
    """
    permission_classes = [IsAuthenticated]

    def _get_address(self, pk, user):
        try:
            return Address.objects.get(pk=pk, user=user)
        except Address.DoesNotExist:
            return None

    @extend_schema(
        summary="Retrieve an address",
        responses={200: AddressSerializer},
        tags=["Addresses"],
    )
    def get(self, request, pk):
        address = self._get_address(pk, request.user)
        if not address:
            return Response({'error': 'Address not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(AddressSerializer(address).data)

    @extend_schema(
        summary="Update an address (full)",
        request=AddressSerializer,
        responses={200: AddressSerializer},
        tags=["Addresses"],
    )
    def put(self, request, pk):
        address = self._get_address(pk, request.user)
        if not address:
            return Response({'error': 'Address not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AddressSerializer(address, data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(
        summary="Partially update an address",
        request=AddressSerializer,
        responses={200: AddressSerializer},
        tags=["Addresses"],
    )
    def patch(self, request, pk):
        address = self._get_address(pk, request.user)
        if not address:
            return Response({'error': 'Address not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AddressSerializer(
            address, data=request.data, partial=True, context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(
        summary="Delete an address",
        responses={204: None},
        tags=["Addresses"],
    )
    def delete(self, request, pk):
        address = self._get_address(pk, request.user)
        if not address:
            return Response({'error': 'Address not found'}, status=status.HTTP_404_NOT_FOUND)
        address.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
