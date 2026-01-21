const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;


app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));
app.use('/uploads', express.static('public/uploads'));


const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

const dataPath = path.join(__dirname, 'data');
const readData = (file) => {
    try {
        const data = fs.readFileSync(path.join(dataPath, file), 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
};

const writeData = (file, data) => {
    fs.writeFileSync(path.join(dataPath, file), JSON.stringify(data, null, 2));
};

// --- API Routes ---

// Login (Mock)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // Simple mock auth
    if (username === 'biblio' && password === 'biblio' ) {
        res.json({ success: true, token: 'mock-token-123', user: { username: 'biblio', role: 'admin' } });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

// Upload Route
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    res.json({ success: true, url: `/uploads/${req.file.filename}` });
});

// Generic CRUD Handler for simple entities
const createCrudRoutes = (entityName, fileName) => {
    const router = express.Router();

    // Create
    router.post('/', (req, res) => {
        const items = readData(fileName);
        const maxId = items.length > 0 ? Math.max(...items.map(i => i.id)) : 0;
        const newItem = { id: maxId + 1, ...req.body };
        items.push(newItem);
        writeData(fileName, items);
        res.status(201).json(newItem);
    });

    // Read All
    router.get('/', (req, res) => {
        const items = readData(fileName);
        res.json(items);
    });

    // Read One
    router.get('/:id', (req, res) => {
        const items = readData(fileName);
        const item = items.find(i => i.id == req.params.id);
        if (item) res.json(item);
        else res.status(404).json({ message: 'Not found' });
    });

    // Update
    router.put('/:id', (req, res) => {
        let items = readData(fileName);
        const index = items.findIndex(i => i.id == req.params.id);
        if (index !== -1) {
            items[index] = { ...items[index], ...req.body };
            writeData(fileName, items);
            res.json(items[index]);
        } else {
            res.status(404).json({ message: 'Not found' });
        }
    });

    // Delete
    router.delete('/:id', (req, res) => {
        let items = readData(fileName);
        const newItems = items.filter(i => i.id != req.params.id);
        if (items.length !== newItems.length) {
            writeData(fileName, newItems);
            res.json({ success: true });
        } else {
            res.status(404).json({ message: 'Not found' });
        }
    });

    return router;
};


app.use('/api/livres', createCrudRoutes('livres', 'livres.json'));
app.use('/api/auteurs', createCrudRoutes('auteurs', 'auteurs.json'));
app.use('/api/adherents', createCrudRoutes('adherents', 'adherents.json'));
app.use('/api/emprunts', createCrudRoutes('emprunts', 'emprunts.json'));
app.use('/api/categories', createCrudRoutes('categories', 'categories.json'));

// Dashboard Stats
app.get('/api/stats', (req, res) => {
    const books = readData('livres.json');
    const members = readData('adherents.json');
    const loans = readData('emprunts.json');
    const authors = readData('auteurs.json');

    // Mock revenue or fines if needed
    const activeLoans = loans.filter(l => l.status === 'Active').length;

    res.json({
        totalBooks: books.length,
        totalMembers: members.length,
        totalAuthors: authors.length,
        activeLoans: activeLoans,
        totalLoans: loans.length
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
