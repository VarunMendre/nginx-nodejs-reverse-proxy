import express from "express";

const app = express();

app.use(express.json());
app.set('trust proxy', true);

app.get("/", (req, res) => {

    console.log(req.headers);
    res.json({ headers: req.headers });
});

app.listen(4000, () => {
    console.log("Server started running on port", 4000);
});
