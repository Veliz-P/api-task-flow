import app from './app'
import config from './config/config'
import { Request, Response } from 'express'

app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`)
})

app.get('/home', (req: Request, res: Response) => {
  try {
    res.send('Welcome to the API Task Flow :)')
  } catch (error) {
    res.status(500).send(error)
  }
})
