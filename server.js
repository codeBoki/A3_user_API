
const express = require('express');
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");

const passport = require("passport");
const passportJWT = require("passport-jwt");
const jwt = require("jsonwebtoken");

dotenv.config();

const userService = require("./user-service.js");

const HTTP_PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(cors());
app.use(passport.initialize());

const ExtractJwt = passportJWT.ExtractJwt;
const JwtStrategy = passportJWT.Strategy;

const jwtOptions = {};
jwtOptions.jwtFromRequest = ExtractJwt.fromAuthHeaderWithScheme("jwt");
jwtOptions.secretOrKey = process.env.JWT_SECRET;                        //<-- secret key from .env file on server.

const strategy = new JwtStrategy(jwtOptions, (jwt_payload, done) => {
    done(null, {
        _id: jwt_payload._id,
        userName: jwt_payload.userName
    });
});

passport.use(strategy);

app.post("/api/user/register", (req, res) => {
    userService.registerUser(req.body)
        .then((msg) => {
            res.json({ message: msg });
        }).catch((msg) => {
            res.status(422).json({ message: msg });
        });
});

app.post("/api/user/login", (req, res) => {
    userService.checkUser(req.body)
        .then((user) => {

            const payload = {
                _id: user._id,
                userName: user.userName
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET);         //<-- creates token here and returns it below.

            res.json({
                message: "login successful",
                token: token
            });
        }).catch((msg) => {
            res.status(422).json({ message: msg });
        });
});

app.get(
    "/api/user/favourites",
    passport.authenticate("jwt", { session: false }),     //<-- Middleware validates the token and attaches the decoded
    (req, res) => {                                          // payload to req.user. 

        userService.getFavourites(req.user._id)           //<-- Since payload contains {_id: user.id, userName: user.userName}  
            .then((data) => {                                // we can use "req.user._id".
                res.json(data);
            }).catch((msg) => {
                res.status(422).json({ error: msg });
            });
    }
);

app.put(
    "/api/user/favourites/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
        userService.addFavourite(req.user._id, req.params.id)
            .then((data) => {
                res.json(data);
            }).catch((msg) => {
                res.status(422).json({ error: msg });
            });
    }
);

app.delete(
    "/api/user/favourites/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
        userService.removeFavourite(req.user._id, req.params.id)
            .then((data) => {
                res.json(data);
            }).catch((msg) => {
                res.status(422).json({ error: msg });
            });
    }
);

userService.connect()
    .then(() => {
        app.listen(HTTP_PORT, () => {
            console.log("API listening on: " + HTTP_PORT);
        });
    })
    .catch((err) => {
        console.log("unable to start the server: " + err);
        process.exit();
    });


















// const express = require('express');
// const app = express();
// const cors = require("cors");
// const dotenv = require("dotenv");
// dotenv.config();
// const userService = require("./user-service.js");

// const HTTP_PORT = process.env.PORT || 8080;

// app.use(express.json());
// app.use(cors());

// app.post("/api/user/register", (req, res) => {
//     userService.registerUser(req.body)
//     .then((msg) => {
//         res.json({ "message": msg });
//     }).catch((msg) => {
//         res.status(422).json({ "message": msg });
//     });
// });

// app.post("/api/user/login", (req, res) => {
//     userService.checkUser(req.body)
//     .then((user) => {
//         res.json({ "message": "login successful"});
//     }).catch(msg => {
//         res.status(422).json({ "message": msg });
//     });
// });

// app.get("/api/user/favourites", (req, res) => {
//     userService.getFavourites(req.user._id)
//     .then(data => {
//         res.json(data);
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })

// });

// app.put("/api/user/favourites/:id", (req, res) => {
//     userService.addFavourite(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// app.delete("/api/user/favourites/:id", (req, res) => {
//     userService.removeFavourite(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// userService.connect()
// .then(() => {
//     app.listen(HTTP_PORT, () => { console.log("API listening on: " + HTTP_PORT) });
// })
// .catch((err) => {
//     console.log("unable to start the server: " + err);
//     process.exit();
// });