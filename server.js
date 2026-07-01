const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;

app.use(express.json());

const jsonFile = path.join(__dirname, 'users.json');

function loadFromFile() {
  const txt = fs.readFileSync(jsonFile, 'utf8');
  return JSON.parse(txt);
}

function dumpToFile(data) {
  fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));
}

app.post('/user', (req, res) => {
  const { name, age, email } = req.body;

  if (!name || !age || !email) {
    return res.status(400).json({ msg: 'need name age and email' });
  }

  const people = loadFromFile();

  const exists = people.some((p) => p.email === email);
  if (exists) {
    return res.status(400).json({ msg: 'email already taken' });
  }

  let maxId = 0;
  for (let i = 0; i < people.length; i++) {
    if (people[i].id > maxId) maxId = people[i].id;
  }

  const newGuy = {
    id: maxId + 1,
    name,
    age,
    email
  };

  people.push(newGuy);
  dumpToFile(people);

  res.status(201).json(newGuy);
});

app.patch('/user/:id', (req, res) => {
  const theId = parseInt(req.params.id);
  const people = loadFromFile();

  let target = null;
  for (let i = 0; i < people.length; i++) {
    if (people[i].id === theId) {
      target = people[i];
      break;
    }
  }

  if (!target) {
    return res.status(404).json({ msg: 'user not found' });
  }

  if (req.body.name) target.name = req.body.name;
  if (req.body.age) target.age = req.body.age;
  if (req.body.email) {
    const taken = people.some((p) => p.email === req.body.email && p.id !== theId);
    if (taken) {
      return res.status(400).json({ msg: 'email already taken' });
    }
    target.email = req.body.email;
  }

  dumpToFile(people);
  res.json(target);
});

app.delete('/user/:id?', (req, res) => {
  let theId = req.params.id ? parseInt(req.params.id) : req.body.id;

  if (!theId) {
    return res.status(400).json({ msg: 'need an id' });
  }

  const people = loadFromFile();
  const before = people.length;

  const updated = [];
  for (let i = 0; i < people.length; i++) {
    if (people[i].id !== theId) {
      updated.push(people[i]);
    }
  }

  if (updated.length === before) {
    return res.status(404).json({ msg: 'user not found' });
  }

  dumpToFile(updated);
  res.json({ msg: 'deleted ok' });
});

app.get('/user/getByName', (req, res) => {
  const searchName = req.query.name;

  if (!searchName) {
    return res.status(400).json({ msg: 'pass name in query' });
  }

  const people = loadFromFile();
  let found = null;

  for (let i = 0; i < people.length; i++) {
    if (people[i].name.toLowerCase() === searchName.toLowerCase()) {
      found = people[i];
      break;
    }
  }

  if (!found) {
    return res.status(404).json({ msg: 'no user with that name' });
  }

  res.json(found);
});

app.get('/user/filter', (req, res) => {
  const minAge = parseInt(req.query.minAge);

  if (isNaN(minAge)) {
    return res.status(400).json({ msg: 'pass minAge in query' });
  }

  const people = loadFromFile();
  const result = [];

  for (let i = 0; i < people.length; i++) {
    if (people[i].age >= minAge) {
      result.push(people[i]);
    }
  }

  res.json(result);
});

app.get('/user', (req, res) => {
  const people = loadFromFile();
  res.json(people);
});

app.get('/user/:id', (req, res) => {
  const theId = parseInt(req.params.id);
  const people = loadFromFile();

  let found = null;
  for (let i = 0; i < people.length; i++) {
    if (people[i].id === theId) {
      found = people[i];
      break;
    }
  }

  if (!found) {
    return res.status(404).json({ msg: 'user not found' });
  }

  res.json(found);
});

app.listen(port, () => {
  console.log('running on http://localhost:' + port);
});
