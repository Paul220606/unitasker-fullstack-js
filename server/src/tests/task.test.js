import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import User from '../models/User.js'
import Task from '../models/Task.js'
import Counter from '../models/Counter.js'
import { connectTestDB, closeTestDB, clearCollection } from './setup.js'

const user = {
    fullName: 'Task Tester',
    username: 'tasktester',
    email: 'tasks@test.com',
    password: 'Test123!'
}

let token

const auth = (req) => req.set('Authorization', `Bearer ${token}`)
const createTask = (body) => auth(request(app).post('/api/task/create')).send({ title: 'A task', category: 'Other', ...body })
const statusOf = async (taskNumber) => (await Task.findOne({ taskNumber })).status

beforeAll(async () => {
    await connectTestDB()
    await request(app).post('/api/auth/register').send(user)
    const res = await request(app).post('/api/auth/login').send({ emailOrUsername: user.username, password: user.password })
    token = res.body.token
})

afterAll(async () => {
    await clearCollection(User)
    await closeTestDB()
})

beforeEach(async () => {
    await clearCollection(Task)
    await clearCollection(Counter)
})

describe('POST /api/task/create: starting status', () => {
    it('starts "In Progress" by default', async () => {
        const res = await createTask({})
        expect(res.body.success).toBe(true)
        expect(await statusOf(1)).toBe('In Progress')
    })

    it('starts "In Progress" when "Start now?" is ticked', async () => {
        await createTask({ status: true })
        expect(await statusOf(1)).toBe('In Progress')
    })

    it('starts "Pending" when "Start now?" is unticked', async () => {
        await createTask({ status: false })
        expect(await statusOf(1)).toBe('Pending')
        expect((await Counter.findOne({})).pendingTasks).toBe(1)
    })

    it('accepts "Pending" by name and ignores finished states', async () => {
        await createTask({ status: 'Pending' })
        await createTask({ status: 'Completed' })
        expect(await statusOf(1)).toBe('Pending')
        expect(await statusOf(2)).toBe('In Progress')
    })
})

describe('GET /api/home/render: earning', () => {
    const earning = async () => {
        const res = await auth(request(app).get('/api/home/render'))
        return res.body.stats.find((s) => s.title === 'Earning').value
    }

    it('adds up the budgets of completed tasks only', async () => {
        await createTask({ budget: 45 })
        await createTask({ budget: 120 })
        await createTask({ budget: 350 })
        await auth(request(app).patch('/api/task/edit')).send({ taskNumber: 1, status: 'Completed' })
        await auth(request(app).patch('/api/task/edit')).send({ taskNumber: 2, status: 'Completed' })
        expect(await earning()).toBe(165)
    })

    it('leaves out deleted tasks', async () => {
        await createTask({ budget: 45 })
        await auth(request(app).patch('/api/task/edit')).send({ taskNumber: 1, status: 'Completed' })
        await auth(request(app).delete('/api/task/softDelete')).send({ taskNumber: 1, status: 'Completed' })
        expect(await earning()).toBe(0)
    })
})
