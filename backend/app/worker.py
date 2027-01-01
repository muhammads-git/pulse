import asyncio
import httpx
from app.modules.monitoring.scheduler import scheduler


async def main():
    async with httpx.AsyncClient(timeout=10.0) as client:
   
        scheduler.start()

        try:
            await asyncio.Event().wait()
        finally:
            scheduler.shutdown(wait=True)

if __name__ == "__main__":
    asyncio.run(main())