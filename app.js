const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const app = express();
const port = 8000;

app.use(express.json()); 
const swaggerDocument = YAML.load(path.join(__dirname, 'swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

let Books = [
    { id: 1, name: "Iron Man", category: "Action", price: 550, stock: 10 },
    { id: 2, name: "Biology", category: "Information", price: 1200, stock: 5 },
    { id: 3, name: "Math Basics", category: "Education", price: 800, stock: 12 },
    { id: 4, name: "Physics", category: "Science", price: 950, stock: 8 },
    { id: 5, name: "Chemistry", category: "Science", price: 900, stock: 6 },
    { id: 6, name: "History of World", category: "History", price: 700, stock: 9 },
    { id: 7, name: "English Grammar", category: "Language", price: 650, stock: 15 },
    { id: 8, name: "Programming JS", category: "Technology", price: 1100, stock: 4 },
    { id: 9, name: "Data Structure", category: "Technology", price: 1300, stock: 7 },
    { id: 10, name: "AI Basics", category: "Technology", price: 1500, stock: 3 }
];
let counter = 11; 

app.get('/Books', (req, res) => {
    let filteredBooks = Books;

    //Search
    if (req.query.search) {
        const searchTerm = req.query.search.toLowerCase();
        filteredBooks = filteredBooks.filter(book => 
            book.name.toLowerCase().includes(searchTerm) || 
            book.category.toLowerCase().includes(searchTerm)
        );
    }

    //Sort
    if (req.query.sort) {
        const sortField = req.query.sort;
        const sortOrder = req.query.order === 'desc' ? -1 : 1;
        filteredBooks = filteredBooks.sort((a, b) => {
            if (a[sortField] < b[sortField]) return -1 * sortOrder;
            if (a[sortField] > b[sortField]) return 1 * sortOrder;
            return 0;
        });
    }

    const bookList = filteredBooks.map(book => {
        return {
            id: book.id,
            name: book.name,
            category: book.category,
            priceDisplay: `฿${book.price}`
        };
    });
    res.json(bookList);
});

app.post('/Books', (req, res) => {
    let newBook = req.body;

    if (!newBook.name || !newBook.price) {
        return res.status(400).json({ message: "Name and Price are required" });
    }

    newBook.id = counter++;
    Books.push(newBook);

    res.status(201).json({
        message: "Book added to inventory",
        data: newBook
    });
});

app.get('/Books/:id', (req, res) => {
    let id = Number(req.params.id);
    let book = Books.find(b => b.id === id);

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    res.json(book);
});

app.put('/Books/:id', (req, res) => {
    let id = Number(req.params.id);
    let updateData = req.body;
    let index = Books.findIndex(b => b.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Book not found" });
    }

    Books[index].name = updateData.name || Books[index].name;
    Books[index].category = updateData.category || Books[index].category;
    Books[index].price = updateData.price || Books[index].price;
    Books[index].stock = updateData.stock || Books[index].stock;

    res.json({
        message: "Update book complete",
        data: Books[index]
    });
});

app.delete('/Books/:id', (req, res) => {
    let id = Number(req.params.id);
    let index = Books.findIndex(b => b.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Book not found" });
    }

    Books.splice(index, 1);

    res.status(200).json({
        message: "Deleted book from inventory successfully",
        indexDeleted: index
    });
});

app.listen(port, () => {
    console.log(`Book Store API & Docs is running:`);
    console.log(`- API: http://localhost:${port}`);
    console.log(`- Docs: http://localhost:${port}/api-docs`);
});