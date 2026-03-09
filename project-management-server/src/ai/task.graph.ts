import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import { extractEntities } from "./entity";
import { extractTime } from "./time";

const GraphState = Annotation.Root({
  message: Annotation<string>(),
  title: Annotation<string>(),
  requiredSkill: Annotation<string | null>(),
  dueDate: Annotation<string | null>(),
  priority: Annotation<string>()
});

type GraphStateType = typeof GraphState.State;

export async function runTaskGraph(message: string) {

  const workflow = new StateGraph(GraphState)

    .addNode("entityNode", async (state: GraphStateType) => {

      const data = extractEntities(state.message);

      return {
        title: data.title,
        requiredSkill: data.requiredSkill ?? null,
        priority: data.priority
      };

    })

    .addNode("timeNode", async (state: GraphStateType) => {

      const date = await extractTime(state.message);

      return {
        dueDate: date ?? null
      };

    })

    .addEdge(START, "entityNode")
    .addEdge("entityNode", "timeNode")
    .addEdge("timeNode", END);

  const app = workflow.compile();

  return app.invoke({
    message,
    title: "",
    requiredSkill: null,
    dueDate: null,
    priority: "medium"
  });
}