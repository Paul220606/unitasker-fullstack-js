// The shared demo account behind "Try as guest".
// Anyone can log into it, so it must stay read-only: if a visitor could rename it
// or change its password, guest login would break for everyone after them.
export const DEMO_USERNAME = process.env.DEMO_USERNAME || 'demo'

export const isDemoUser = (user) => !!user && user.username === DEMO_USERNAME
