import { Router, type Request, type Response } from "express";
import { ListEntity } from "../typeorm/entities/ListEntity.ts";
import { CardEntity } from "../typeorm/entities/CardEntity.ts";
import { TypeOrmListRepository } from "../typeorm/TypeOrmListRepository.ts";
import { ListListsUseCase } from "../../useCase/list/ListListsUseCase.ts";
import { ListController } from "../../interfaceAdapter/controller/ListController.ts";
import { CardController } from "../../interfaceAdapter/controller/CardController.ts";
import { AppDataSource } from "../../datasource.ts";
import { CreateListUseCase } from "../../useCase/list/CreateListUseCase.ts";
import { DeleteListUseCase } from "../../useCase/list/DeleteListUseCase.ts";
import { UpdateListUseCase } from "../../useCase/list/UpdateListUseCase.ts";

// Repository - TypeORMのAppDataSourceの実体をここで渡している
const listRepository = new TypeOrmListRepository(
  AppDataSource.getRepository(ListEntity),
);
// const cardRepository = new TypeOrmCardRepository(
//   AppDataSource.getRepository(CardEntity),
// );

// UseCase - UseCase側ではdomain/repository/xxxRepositoryのInterfaceにのみ依存させている
const listListsUseCase = new ListListsUseCase(listRepository);
const createListUseCase = new CreateListUseCase(listRepository);
const deleteListUseCase = new DeleteListUseCase(listRepository);
const updateListUseCase = new UpdateListUseCase(listRepository);

// Controller
const listController = new ListController(
  listListsUseCase,
  createListUseCase,
  deleteListUseCase,
  updateListUseCase,
);
const cardController = new CardController();

const router = Router();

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
