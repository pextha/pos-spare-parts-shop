const app = require('../app');

describe('App Import Test', () => {
    it('should load app without crashing', () => {
        expect(app).toBeDefined();
    });
});
