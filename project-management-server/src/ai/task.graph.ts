import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import { extractEntities } from "./entity";
import { extractTime } from "./time";
import { extractPriority } from "./priority";

//  Define the Graph State
const GraphState = Annotation.Root({
  message: Annotation<string>(),
  title: Annotation<string>(),
  assignedToName: Annotation<string | null>(),
  dueDate: Annotation<string | null>(),
  priority: Annotation<string | null>()
});

//  Extract the Type for use in node functions
type GraphStateType = typeof GraphState.State;

export async function runTaskGraph(message: string) {
  // Create StateGraph - pass GraphState directly
  const workflow = new StateGraph(GraphState)
    // 3. Add 'entity' node
    .addNode("entity", async (state: GraphStateType) => {
      const data = await extractEntities(state.message);
      return {
        title: data.title,
        assignedToName: data.assignedToName ?? null,
      };
    })
    //  Add 'time' node
    .addNode("time", async (state: GraphStateType) => {
      const date = await extractTime(state.message);
      return {
        dueDate: date ?? null,
      };
    })
    .addNode("priorityNode", (state)=>({
      priority: extractPriority(state.message)
    }))
    //  Define edges using START and END constants
    .addEdge(START, "entity")
    .addEdge("entity", "time")
    .addEdge("time","priorityNode")
    .addEdge("priorityNode", END);

  //  Compile and Invoke
  const app = workflow.compile();
  
  return app.invoke({
    message,
    title: "",
    assignedToName: null,
    dueDate: null,
    priority:null
  });
}