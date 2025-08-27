const { faker } = require('@faker-js/faker');
require('dotenv').config();
const mysql = require('mysql2');
const express = require('express');
const methodOverride = require("method-override");
const app = express();
const path = require('path');
const { v4: uuidv4 } = require("uuid");

app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));


const PORT = process.env.PORT || 8080;


app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "/views"));

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  database: process.env.DB_NAME || 'store_app',
  password: process.env.DB_PASS || '',
});

// Validate DB connection on startup for clearer errors
connection.connect((err) => {
  if (err) {
    console.error("Failed to connect to MySQL:", err.message);
    console.error("Check your DB env vars (DB_HOST, DB_USER, DB_PASS, DB_NAME) and that MySQL is reachable.");
  } else {
    console.log("Connected to MySQL at", process.env.DB_HOST || 'localhost');
  }
});


let getRandomUser = ()=> {
  return [
    faker.string.uuid(),
    faker.internet.username(), // before version 9.1.0, use userName()
    faker.internet.email(),
    faker.internet.password(),
  ];
};



//?INSERTING NEW DATA

// let q = "INSERT INTO users (id, username, email, password) VALUES ?";
// let userss = [
//     ["123b", "123_newuserb", "abc@gmail.comb", "abcb"],
//     ["123c", "123_newuserc", "abc@gmail.comc", "abcc"]
// ];



// let data =[];

// for(let i = 0; i < 100; i++){
//     data.push(getRandomUser());
// }

//?HOME ROUTE

app.get("/", (req, res) => {
  let q = "SELECT count(*) FROM users"
  try{
    connection.query(q, (err, result) => {
    if (err) throw err;
    let count = result[0]["count(*)"]
    res.render("home.ejs", {count});
  });
  } catch (error) {
      console.error("Error connecting to the database:", error);
      res.send("some error in home page");
  }
});


//?SHOW ROUTE

app.get("/user", (req, res) => {
  let q = `SELECT * FROM users`;
  try{
    connection.query(q, (err, users) => {
    if (err) throw err;
    res.render("showusers.ejs", {users});
  });
  } catch (error) {
      console.error("Error connecting to the database:", error);
      res.send("some error in show page");
  }
});


//?EDIT ROUTE

app.get("/users/:id/edit", (req, res) => {
  let {id} = req.params;
  let q = `SELECT * FROM users WHERE id='${id}'`;
  try{
    connection.query(q, (err, result) => {
    if (err) throw err;
    let user = result[0];
    res.render("edit.ejs", {user});
  });
  } catch (error) {
      console.error("Error connecting to the database:", error);
      res.send("some error in edit page");
  }
});


//?UPDATE ROUTE

app.patch("/user/:id", (req, res) => {
  let {id} = req.params;
  let {username, password} = req.body;
  let q = `SELECT * FROM users WHERE id='${id}'`;
  try{
    connection.query(q, (err, result) => {
    if (err) throw err;
    let user = result[0];
    if(password != user.password){
      res.send("WRONG PASSWORD");
    } else {
      let q2 = `UPDATE users SET username='${username}' WHERE id='${id}'`;
      connection.query(q2, (err, result) => {
        if (err) throw err;
        res.redirect("/user");
      });
    }
  });
  } catch (error) {
      console.error("Error connecting to the database:", error);
      res.send("some error in update page");
  }
});


//?DELETE ROUTE

app.delete("/users/:id", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;

  let q = "SELECT * FROM users WHERE id = ?";
  connection.query(q, [id], (err, result) => {
    if (err) return res.send("Database error");

    let user = result[0];
    if (!user) {
      return res.send("User not found");
    }

    if (password !== user.password) {
      return res.send("WRONG PASSWORD");
    }

    let q2 = "DELETE FROM users WHERE id = ?";
    connection.query(q2, [id], (err2) => {
      if (err2) return res.send("Error deleting user");
      res.redirect("/user");
    });
  });
});



//?ROUTE TO RENDER DELETE FORM


app.get("/users/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = "SELECT * FROM users WHERE id = ?";
  connection.query(q, [id], (err, result) => {
    if (err) return res.send("DB error");
    let user = result[0];
    if (!user) return res.send("User not found");
    res.render("delete.ejs", { user });
  });
});


//?ADD NEW USER ROUTE

app.get("/users/new", (req, res) => {
  res.render("new.ejs");
});


//?CREATE NEW USER ROUTE


app.post("/users", (req, res) => {
  console.log("Incoming /users payload:", req.body);
  let { username, email, password, confirmPassword } = req.body;

  // basic validation
  if (!username || !email || !password) {
    return res.status(400).send("Missing required fields");
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).send("Passwords do not match");
  }

  // normalize inputs
  username = String(username).trim();
  email = String(email).trim();
  password = String(password);

  // enforce schema length limits (schema: VARCHAR(50) for id, username, email, password)
  if (username.length > 50) {
    return res.status(400).send("Username must be 50 characters or fewer");
  }
  if (email.length > 50) {
    return res.status(400).send("Email must be 50 characters or fewer");
  }
  if (password.length > 50) {
    return res.status(400).send("Password must be 50 characters or fewer");
  }

  // Use MySQL to generate UUID to avoid runtime issues with faker
  let q = "INSERT INTO users (id, username, email, password) VALUES (UUID(), ?, ?, ?)";
  connection.query(q, [username, email, password], (err, result) => {
    if (err) {
      console.error("Add user failed:", err);
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).send("Username already exists");
      }
      if (err.code === "ER_DATA_TOO_LONG") {
        return res.status(400).send("One or more fields are too long for the database schema");
      }
      // Include error details to help debug locally
      return res.status(500).send(`Error adding user: ${err.code || "UNKNOWN"} - ${err.sqlMessage || err.message}`);
    }
    res.redirect("/user");
  });
});










app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});






// try{
//     connection.query(q, [data], (err, result) => {
//     if (err) throw err;
//     console.log(result);
// });
// } catch (error) {
//     console.error("Error connecting to the database:", error);
// }

// connection.end();



//*& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p

//*IN ORDER TO INSERT IN BULK WE USE FAKER TO GENERATE DATA
