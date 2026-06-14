import { serve } from '@hono/node-server'
import { app } from './app.js'

const hostname = process.env.HOST ?? 'localhost'
const port = Number(process.env.PORT ?? 3000)

serve(
  {
    fetch: app.fetch,
    hostname,
    port,
  },
  () => {
    console.log(`listening on http://${hostname}:${port}`)
  }
)
