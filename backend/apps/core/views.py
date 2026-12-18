from django.conf import settings
from django.db import DatabaseError, connection
from django.http import JsonResponse
from redis import Redis
from redis.exceptions import RedisError


def live(request):
    return JsonResponse({"status": "ok"})


def ready(request):
    checks = {"database": False, "redis": False}

    try:
        connection.ensure_connection()
        checks["database"] = True
    except DatabaseError:
        pass

    try:
        with Redis.from_url(settings.CELERY_BROKER_URL) as client:
            checks["redis"] = bool(client.ping())
    except RedisError:
        pass

    status_code = 200 if all(checks.values()) else 503
    return JsonResponse(
        {"status": "ok" if status_code == 200 else "unavailable", "checks": checks},
        status=status_code,
    )
