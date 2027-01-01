from app.modules.monitoring.models import *
from sqlalchemy import select
from apscheduler.schedulers.asyncio import AsyncIOScheduler

# instance 
schedular = AsyncIOScheduler()


async def get_active_endpoints(db):

   result = await db.execute(
         select(Endpoint).where(Endpoint.is_active.is_(True))
      )
   return result.scalars().all()



# schedule endpoints as per their check interval...
async def schedule_endpoint_checks():
   endpoints = await get_active_endpoints()

   for endpoint in endpoints:
      schedular.add_job(...,
                        trigger='interval',
                        seconds=endpoint.check_interval)


