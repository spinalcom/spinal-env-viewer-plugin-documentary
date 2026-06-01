import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
import { SPINAL_RELATION_PTR_LST_TYPE, SpinalGraphService } from "spinal-env-viewer-graph-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { DOCUMENTARY_CONTEXT_TYPE, DOWNLOAD_DIALOG_ID, SIDEBAR } from "../js/constants";
import { TO_DOCUMENTARY_RELATION } from "spinal-env-viewer-plugin-documentation-service";

console.log("DownloadBtn loaded", TO_DOCUMENTARY_RELATION); // Debug log to confirm the button is loaded

class DownloadBtn extends SpinalContextApp {
    constructor() {
        super("Download Document", "download a document from the selected node", {
            icon: "file_download",
            icon_type: "in",
            backgroundColor: "#FF0000",
            fontColor: "#FFFFFF",
        });
    }

    async isShown(option) {
        const contextType = option.context.type.get();

        if (contextType === DOCUMENTARY_CONTEXT_TYPE) return 1;

        const node = SpinalGraphService.getRealNode(option.selectedNode.id.get());
        // if (node.hasRelation(TO_DOCUMENTARY_RELATION, SPINAL_RELATION_PTR_LST_TYPE)) return 1;

        return -1; // always show the button
    }

    async action(option) {
        const selectedNodeId = option.selectedNode.id.get();
        const contextId = option.context.id.get();

        spinalPanelManagerService.openPanel(DOWNLOAD_DIALOG_ID, {
            selectedNode: SpinalGraphService.getRealNode(selectedNodeId),
            context: SpinalGraphService.getRealNode(contextId),
        });
    }
}


const downloadBtn = new DownloadBtn();
spinalContextMenuService.registerApp(SIDEBAR, downloadBtn);
export default downloadBtn;