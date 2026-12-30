import { Router, type Request, type Response } from "express";
import { ListEntity } from "../typeorm/entities/ListEntity.ts";
import { CardEntity } from "../typeorm/entities/CardEntity.ts";
import { TypeOrmListRepository } from "../typeorm/TypeOrmListRepository.ts";
import { TypeOrmCardRepository } from "../typeorm/TypeOrmCardRepository.ts";
import { AppDataSource } from "../../datasource.ts";
import { ListListUseCase } from "../../useCase/list/ListListUseCase.ts";
import { CreateListUseCase } from "../../useCase/list/CreateListUseCase.ts";
import { DeleteListUseCase } from "../../useCase/list/DeleteListUseCase.ts";
import { UpdateListUseCase } from "../../useCase/list/UpdateListUseCase.ts";
import { ListCardUseCase } from "../../useCase/card/ListCardUseCase.ts";
import { CreateCardUseCase } from "../../useCase/card/CreateCardUseCase.ts";
import { DeleteCardUseCase } from "../../useCase/card/DeleteCardUseCase.ts";
import { UpdateCardUseCase } from "../../useCase/card/UpdateCardUseCase.ts";
import { ListController } from "../../interfaceAdapter/controller/ListController.ts";
import { CardController } from "../../interfaceAdapter/controller/CardController.ts";

// Repository - TypeORMのAppDataSourceの実体をここで渡している
const listRepository = new TypeOrmListRepository(
  AppDataSource.getRepository(ListEntity),
);
const cardRepository = new TypeOrmCardRepository(
  AppDataSource.getRepository(CardEntity),
);

// UseCase - UseCase側ではdomain/repository/xxxRepositoryのInterfaceにのみ依存させている
const listListsUseCase = new ListListUseCase(listRepository);
const createListUseCase = new CreateListUseCase(listRepository);
const deleteListUseCase = new DeleteListUseCase(listRepository);
const updateListUseCase = new UpdateListUseCase(listRepository);

const listCardUseCase = new ListCardUseCase(cardRepository);
const createCardUseCase = new CreateCardUseCase(cardRepository, listRepository);
const deleteCardUseCase = new DeleteCardUseCase(cardRepository);
const updateCardUseCase = new UpdateCardUseCase(cardRepository, listRepository);

// Controller
const listController = new ListController(
  listListsUseCase,
  createListUseCase,
  deleteListUseCase,
  updateListUseCase,
);

const cardController = new CardController(
  listCardUseCase,
  createCardUseCase,
  deleteCardUseCase,
  updateCardUseCase,
);

// Router
const router = Router();

// Endpoint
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
