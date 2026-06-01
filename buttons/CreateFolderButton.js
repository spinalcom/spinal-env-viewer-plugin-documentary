import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { DOCUMENTARY_CONTEXT_TYPE, DOCUMENTARY_GROUP_TYPE, SIDEBAR, CREATE_FOLDER_DIALOG_ID } from "../js/constants";
import { SpinalGraphService } from "spinal-env-viewer-graph-service";
import { DIRECTORY_NODE_TYPE } from "spinal-env-viewer-plugin-documentation-service";

console.log("CreateFolderButton loaded", DIRECTORY_NODE_TYPE); // Debug log to confirm the button is loaded

class CreateFolderButton extends SpinalContextApp {
    constructor() {
        super("Create Folder", "Create a new folder in the current node", {
            icon: "create_new_folder",
            icon_type: "in",
            backgroundColor: "#FF0000",
            fontColor: "#FFFFFF",
        });
    }

    async isShown(option) {
        const selectedNodeType = option.selectedNode.type.get();
        const contextType = option.context.type.get();

        if (contextType !== DOCUMENTARY_CONTEXT_TYPE) return -1;

        // if (selectedNodeType == DIRECTORY_NODE_TYPE || selectedNodeType == DOCUMENTARY_GROUP_TYPE) return 1;

        if (selectedNodeType == DIRECTORY_NODE_TYPE || selectedNodeType == DOCUMENTARY_CONTEXT_TYPE) return 1;

        return -1;
    }

    async action(option) {
        const selectedNodeId = option.selectedNode.id.get();
        const contextId = option.context.id.get();

        spinalPanelManagerService.openPanel(CREATE_FOLDER_DIALOG_ID, {
            selectedNode: SpinalGraphService.getRealNode(selectedNodeId),
            context: SpinalGraphService.getRealNode(contextId),
        });
    }

}


const createFolderButton = new CreateFolderButton();
spinalContextMenuService.registerApp(SIDEBAR, createFolderButton);
export default createFolderButton;