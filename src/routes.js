import { Router } from "express";
import crud from "./controllers/task/crudController.js";

const routes = Router();

routes.post("/tasks", crud.create);
routes.get("/tasks", crud.read);
routes.put("/tasks/:id", crud.put);
routes.delete("/tasks/:id", crud.delete);
routes.patch("/tasks/:id/complete", crud.toggleComplete);

export default routes;