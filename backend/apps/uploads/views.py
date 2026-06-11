import cloudinary
import cloudinary.uploader
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status

# Configure Cloudinary from Django settings
_cfg = settings.CLOUDINARY_STORAGE
cloudinary.config(
    cloud_name=_cfg['CLOUD_NAME'],
    api_key=_cfg['API_KEY'],
    api_secret=_cfg['API_SECRET'],
    secure=True,
)


class ProductImageUploadView(APIView):
    """
    POST /api/upload/product-image/
    Accepts: multipart/form-data with field 'image' (file)
    Returns: { url, public_id }
    Admin only.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

        file = request.FILES.get('image')
        if not file:
            return Response({'error': 'No image file provided'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            result = cloudinary.uploader.upload(
                file,
                folder='vrinda/products',
                resource_type='image',
                allowed_formats=['jpg', 'jpeg', 'png', 'webp'],
                transformation=[{'quality': 'auto', 'fetch_format': 'auto'}],
            )
            return Response({
                'url': result['secure_url'],
                'public_id': result['public_id'],
                'width': result.get('width'),
                'height': result.get('height'),
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class ProfileImageUploadView(APIView):
    """
    POST /api/upload/profile-image/
    Accepts: multipart/form-data with field 'image' (file)
    Returns: { url, public_id }
    Authenticated users only — uploads their own avatar.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file = request.FILES.get('image')
        if not file:
            return Response({'error': 'No image file provided'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            result = cloudinary.uploader.upload(
                file,
                folder=f'vrinda/profiles/{request.user.id}',
                resource_type='image',
                allowed_formats=['jpg', 'jpeg', 'png', 'webp'],
                transformation=[
                    {'width': 400, 'height': 400, 'crop': 'fill', 'gravity': 'face'},
                    {'quality': 'auto', 'fetch_format': 'auto'},
                ],
                overwrite=True,
                public_id=f'user_{request.user.id}_avatar',
            )
            return Response({
                'url': result['secure_url'],
                'public_id': result['public_id'],
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
