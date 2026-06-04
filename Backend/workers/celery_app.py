from celery import Celery
from app.config import settings

# Initialize Celery app
# Using Redis as the broker and result backend
celery_app = Celery(
    "workers",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=[
        "workers.tasks.alert_task",
        "workers.tasks.report_task",
        "workers.tasks.retrain_task",
        "workers.tasks.ingest_task",
    ]
)

# Optional configurations
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Load periodic schedules
import workers.schedules
