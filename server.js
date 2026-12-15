const app = require('./src/app');
const { port } = require('./src/config');

app.listen(port, () => console.log(`Roadwater is running at http://localhost:${port}`));
