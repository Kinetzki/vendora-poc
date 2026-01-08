from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from connections import init_models
from contextlib import asynccontextmanager
from routes.main_route import router

@asynccontextmanager
async def lifespan(_):
    print("[+] Starting server...")
    await init_models()
    yield

app = FastAPI(title='Vendor Credentialing', lifespan=lifespan)

app.add_middleware(
   CORSMiddleware,
   allow_origins="*",
   allow_credentials=True,
   allow_methods=['*'],
   allow_headers=['*'],
)

app.include_router(router)