import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { DOCUMENTARY_CONTEXT_TYPE, DOCUMENTARY_GROUP_TYPE, SIDEBAR, IMPORT_FROM_DRIVE_DIALOG_ID } from "../js/constants";
import { DIRECTORY_NODE_TYPE } from "spinal-env-viewer-plugin-documentation-service";
import { SpinalGraphService } from "spinal-env-viewer-graph-service";


class ImportFromDrive extends SpinalContextApp {
    constructor() {
        super("Import from Drive", "import files from spinal drive", {
            icon: "backup",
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

        spinalPanelManagerService.openPanel(IMPORT_FROM_DRIVE_DIALOG_ID, {
            context: SpinalGraphService.getRealNode(contextId),
            selectedNode: SpinalGraphService.getRealNode(selectedNodeId),
        });
    }

}


const importFromDrive = new ImportFromDrive();
spinalContextMenuService.registerApp(SIDEBAR, importFromDrive);
export default importFromDrive;