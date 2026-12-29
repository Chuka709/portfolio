// Интеграцийн тестүүд тусдаа DB-д ажиллана (.env.test эсвэл CI-ийн орчин).
import { config } from 'dotenv'

config({ path: '.env.test' })
process.env.PAYLOAD_DISABLE_REVALIDATE = 'true'
