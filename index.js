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
  let { username, email, password } = req.body;

  // generate a random id (you can also let DB auto-generate if id is AUTO_INCREMENT)
  let id = faker.string.uuid();  

  let q = "INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)";
  connection.query(q, [id, username, email, password], (err, result) => {
    if (err) return res.send("Error adding user");
    res.redirect("/user"); // go back to list of users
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
