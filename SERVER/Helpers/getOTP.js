import { randomInt } from 'crypto'

export default (done) => {
    done(String(randomInt(0, 100000)).padStart(5, '0'))
}
