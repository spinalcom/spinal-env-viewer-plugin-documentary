import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { DOCUMENTARY_CONTEXT_TYPE, DOCUMENTARY_GROUP_TYPE, SIDEBAR, UPLOAD_FILE_DIALOG_ID } from "../js/constants";
import { DIRECTORY_NODE_TYPE } from "spinal-env-viewer-plugin-documentation-service";
import { SpinalGraphService } from "spinal-env-viewer-graph-service";

class AddFileButton extends SpinalContextApp {
    constructor() {
        super("Upload file", "uploadFile files from your device", {
            icon: "upload_file",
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

        spinalPanelManagerService.openPanel(UPLOAD_FILE_DIALOG_ID, {
            selectedNode: SpinalGraphService.getRealNode(selectedNodeId),
            context: SpinalGraphService.getRealNode(contextId),
        });
    }

}


const addFileButton = new AddFileButton();
spinalContextMenuService.registerApp(SIDEBAR, addFileButton);
export default addFileButton;