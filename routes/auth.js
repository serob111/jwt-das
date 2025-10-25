import express from 'express'
import authController from '../controllers/authController.js'
import { isAuthenticated } from '../middlewares/isAuth.js'
export const authRouter = express.Router()

authRouter.post('/signup', authController.signUp)
authRouter.post('/signin', authController.signIn)
authRouter.use(isAuthenticated)
authRouter.get('/user', authController.getAuth)
authRouter.patch('/login', authController.changeLogin)

