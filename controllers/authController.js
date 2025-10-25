import { editUser, getUser, saveUser } from '../services/db.js';
import bcrypt from 'bcrypt'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()

class AuthController {
    async signUp(req, res) {
        const {
            name,
            surname,
            login,
            password
        } = req.body


        if (!name?.trim() || !surname?.trim() || !login?.trim()) {
            return res.status(400).send({
                message: "Missing fields"
            })
        }
        if (password.length < 6) {
            return res.status(400).send({
                message: "Password is not valid"
            })
        }

        const found = await getUser(user => user.login == login)

        if (found) {
            return res.status(400).send({
                message: "Login is busy"
            })
        }

        const hashed = await bcrypt.hash(password, 10)
        saveUser({
            name: name,
            surname: surname,
            login: login,
            password: hashed
        })

        res.status(201).send({ ok: true })
    }

    async signIn(req, res) {
        const {
            login,
            password
        } = req.body
        if (!login?.trim() || !password?.trim()) {
            return res.status(400).send({
                message: "Missing fields"
            })
        }
        const found = await getUser(user => user.login == login)
        if (!found) {
            return res.status(404).send({ message: 'user not found' })
        }
        const match = await bcrypt.compare(password, found.password)
        if (!match) {
            return res.status(400).send({ message: 'Invalid credentials' })
        }
        const token = jwt.sign({
            id: found.id
        }, process.env.JWT_SECRET, { expiresIn: '20m' })
        res.status(200).send({ token })
    }

    async getAuth(req, res) {
        const user = await getUser(user => user.id == req.user.id)
        res.send({ user })
    }

    async changeLogin(req, res) {
        const {
            newLogin,
            password
        } = req.body
        if (!newLogin || !password) {
            return res.status(400).send({
                message: "Missing fields"
            })
        }
        const user = await getUser(user => user.id == req.user.id)
        const found = await getUser(user => user.login == newLogin)
        const match = await bcrypt.compare(password, user.password)
        if (!match) {
            return res.status(400).send({ message: 'Invalid password' })
        }
        if (found) {
            return res.status(400).send({
                message: "Login is busy"
            })
        }
        const updated = await editUser(user.id, { login: newLogin });
        res.send({ message: `user updated successfuly`, user: updated })

    }
}
export default new AuthController()