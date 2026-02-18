import {
    createTask,
    listTasks,
    updateTask,
    deleteTask,
    toggleTaskComplete
} from "../../database/persist.js";

function json(res, status, payload) {
    return res.status(status).json(payload);
}

export default {

    /**
     * Cria uma nova tarefa
     */
    async create(request, res) {
        try {
            const { title, description } = request.body ?? {};

            if (!title || !description) {
                return json(res, 400, {
                    error: "Campos obrigatórios: title e description.",
                });
            }

            const task = await createTask({
                title: String(title),
                description: String(description),
            });

            return json(res, 201, task);
        } catch (err) {
            return json(res, 500, {
                error: "Erro ao criar tarefa.",
                details: err?.message,
            });
        }
    },

    /**
     * Lista todas as tarefas
     */
    async read(request, res) {
        try {
            const { search, title, description } = request.query ?? {};

            const tasks = await listTasks({
                search: search ? String(search) : undefined,
                title: title ? String(title) : undefined,
                description: description ? String(description) : undefined,
            });

            return json(res, 200, tasks);
        } catch (err) {
            return json(res, 500, {
                error: "Erro ao listar tarefas.",
                details: err?.message,
            });
        }
    },

    /**
     * Altualiza uma parefa pelo ID
     */
    async put(request, res) {
        try {
            const { id } = request.params ?? {};
            const { title, description } = request.body ?? {};

            if (!id) return json(res, 400, { error: "Parâmetro obrigatório: ID." });

            const hasTitle = typeof title !== "undefined";
            const hasDesc = typeof description !== "undefined";

            if (!hasTitle && !hasDesc) {
                return json(res, 400, {
                    error: "Envie pelo menos um campo: title e/ou description.",
                });
            }

            if (hasTitle && (!title || !String(title).trim())) {
                return json(res, 400, { error: "title não pode ser vazio." });
            }
            if (hasDesc && (!description || !String(description).trim())) {
                return json(res, 400, { error: "description não pode ser vazio." });
            }

            const updated = await updateTask(String(id), {
                ...(hasTitle ? { title: String(title) } : {}),
                ...(hasDesc ? { description: String(description) } : {}),
            });

            if (!updated) {
                return json(res, 404, {
                    error: "Tarefa não encontrada para o id informado.",
                });
            }

            return json(res, 200, updated);
        } catch (err) {
            return json(res, 500, {
                error: "Erro ao atualizar tarefa.",
                details: err?.message,
            });
        }
    },

    /**
     * Deleta uma tarefa pelo ID
     */
    async delete(request, res) {
        try {
            const { id } = request.params ?? {};
            if (!id) return json(res, 400, { error: "Parâmetro obrigatório: id." });

            const ok = await deleteTask(String(id));
            if (!ok) {
                return json(res, 404, {
                    error: "Tarefa não encontrada para o id informado.",
                });
            }

            return res.status(204).send();
        } catch (err) {
            return json(res, 500, {
                error: "Erro ao remover tarefa.",
                details: err?.message,
            });
        }
    },

    /**
     * Marca tarefa como completa e insere a data
     */
    async toggleComplete(req, res) {
        try {
            const { id } = req.params ?? {};
            if (!id) return json(res, 400, { error: "Parâmetro obrigatório: id." });

            const updated = await toggleTaskComplete(String(id));
            if (!updated) {
                return json(res, 404, {
                    error: "Tarefa não encontrada para o id informado.",
                });
            }

            return json(res, 200, updated);
        } catch (err) {
            return json(res, 500, {
                error: "Erro ao concluir tarefa.",
                details: err?.message,
            });
        }
    }

};