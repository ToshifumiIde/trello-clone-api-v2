import { Router, Request, Response } from "express";
import { ListController } from "../../interfaceAdapter/controller/ListController.ts";
import { CardController } from "../../interfaceAdapter/controller/CardController.ts";

const router = Router();

const listController = new ListController();
const cardController = new CardController();

router.get("/lists", (req: Request, res: Response) => {
  listController.listLists(req, res);
});
router.post("/lists", (req: Request, res: Response) => {
  listController.createList(req, res);
});
router.put("/lists", (req: Request, res: Response) => {
  listController.updateLists(req, res);
});
router.delete("/lists/:id", (req: Request, res: Response) => {
  listController.deleteListByListId(req, res);
});

router.get("/cards", (req: Request, res: Response) => {
  cardController.listCards(req, res);
});
router.post("/cards", (req: Request, res: Response) => {
  cardController.createCard(req, res);
});
router.put("/cards", (req: Request, res: Response) => {
  cardController.updateCards(req, res);
});
router.delete("/cards/:id", (req: Request, res: Response) => {
  cardController.deleteCardByCardId(req, res);
});

export default router;
