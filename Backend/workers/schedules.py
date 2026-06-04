from celery.schedules import crontab
from workers.celery_app import celery_app

# Define periodic task schedules (Celery Beat)
celery_app.conf.beat_schedule = {
    # Scan inventory for low stock alerts automatically every 1 hour
    "scan-inventory-every-hour": {
        "task": "workers.tasks.alert_task.check_low_stock_alerts",
        "schedule": 3600.0, # Every 3600 seconds (1 hour)
    },
    
    # Automatically retrain ML demand forecasting models every Sunday at midnight
    "retrain-forecasting-model-weekly": {
        "task": "workers.tasks.retrain_task.retrain_demand_forecasting_model",
        "schedule": crontab(hour=0, minute=0, day_of_week="sunday"),
    }
}
