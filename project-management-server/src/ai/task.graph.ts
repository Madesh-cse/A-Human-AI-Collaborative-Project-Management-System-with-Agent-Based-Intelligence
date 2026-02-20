import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import { extractEntities } from "./entity";
import { extractTime } from "./time";
import { extractPriority } from "./priority";

const GraphState = Annotation.Root({
  message: Annotation<string>(),
  title: Annotation<string>(),
  assignedToName: Annotation<string | null>(),
  dueDate: Annotation<string | null>(),
  priority: Annotation<string>(),
  confidence: Annotation<number>()
});

type GraphStateType = typeof GraphState.State;

export async function runTaskGraph(message: string) {

  const workflow = new StateGraph(GraphState)

    // ENTITY NODE
    .addNode("entityNode", async (state: GraphStateType) => {
      const data = await extractEntities(state.message);
      return {
        title: data.title,
        assignedToName: data.assignedToName ?? null,
      };
    })

    // TIME NODE
    .addNode("timeNode", async (state: GraphStateType) => {
      const date = await extractTime(state.message);
      return { dueDate: date ?? null };
    })

    // PRIORITY NODE
    .addNode("priorityNode", (state: GraphStateType) => ({
      priority: extractPriority(state.message)
    }))

    // CONFIDENCE NODE (Enterprise Feature)
    .addNode("confidenceNode", (state: GraphStateType) => {
      let score = 0;

      if (state.title) score += 0.3;
      if (state.assignedToName) score += 0.3;
      if (state.dueDate) score += 0.2;
      if (state.priority !== "NORMAL") score += 0.2;

      return { confidence: score };
    })

    .addEdge(START, "entityNode")
    .addEdge("entityNode", "timeNode")
    .addEdge("timeNode", "priorityNode")
    .addEdge("priorityNode", "confidenceNode")
    .addEdge("confidenceNode", END);

  const app = workflow.compile();

  return app.invoke({
    message,
    title: "",
    assignedToName: null,
    dueDate: null,
    priority: "NORMAL",
    confidence: 0
  });
}
