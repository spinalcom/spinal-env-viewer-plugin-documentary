import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
import { SpinalGraphService } from "spinal-env-viewer-graph-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { LINK_DOCUMENT_DIALOG_ID, SIDEBAR } from "../js/constants";


class LinkDocumentBtn extends SpinalContextApp {
    constructor() {
        super("Link Document", "link a document to the selected node", {
            icon: "attach_file",
            icon_type: "in",
            backgroundColor: "#FF0000",
            fontColor: "#FFFFFF",
        });
    }

    async isShown(option) {
        return 1; // always show the button
    }

    async action(option) {
        const selectedNodeId = option.selectedNode.id.get();
        const contextId = option.context.id.get();

        spinalPanelManagerService.openPanel(LINK_DOCUMENT_DIALOG_ID, {
            selectedNode: SpinalGraphService.getRealNode(selectedNodeId),
            context: SpinalGraphService.getRealNode(contextId),
        });
    }
}


const linkDocumentBtn = new LinkDocumentBtn();
spinalContextMenuService.registerApp(SIDEBAR, linkDocumentBtn);
export default linkDocumentBtn;