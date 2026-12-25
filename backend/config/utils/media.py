from django.core import signing
from django.conf import settings
from django.http import JsonResponse
from django.views.static import serve
from django.core.files.storage import FileSystemStorage

SALT = "private-media"


class SignedMediaStorage(FileSystemStorage):
    def url(self, name):
        token = signing.dumps(name.replace("\\", "/"), salt=SALT)
        return f"{super().url(name)}?token={token}"


def is_allowed(path, token):
    if path.startswith(settings.CKEDITOR_5_UPLOAD_PATH):
        return True

    try:
        return signing.loads(token, salt=SALT, max_age=settings.MEDIA_URL_MAX_AGE) == path
    except signing.BadSignature:
        return False


def protected_media(request, path):
    if not is_allowed(path, request.GET.get("token", "")):
        return JsonResponse(
            {"status": "fail", "data": {"detail": "This file link is invalid or has expired."}},
            status=403,
        )
    return serve(request, path, document_root=settings.MEDIA_ROOT)
