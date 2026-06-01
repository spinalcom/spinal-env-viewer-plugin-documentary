import { SpinalContextApp } from "spinal-env-viewer-context-menu-service";
const { spinalPanelManagerService } = require("spinal-env-viewer-panel-manager-service");
import { spinalContextMenuService } from "spinal-env-viewer-context-menu-service";
import { DOCUMENTARY_CONTEXT_TYPE, HEADERBAR } from "../js/constants";

class CreateFileContextButton extends SpinalContextApp {
    constructor() {
        super("Create Documentary Context", "create Documentary Context", {
            icon: "library_add",
            icon_type: "in",
            backgroundColor: "#1976D2",
            fontColor: "#FFFFFF",
        });
    }

    async isShown(option) {
        // Show only if not already a documentary context
        return true; // Optionally, you can add logic here to check the current context and return false if it's already a documentary context
    }

    async action(option) {
        // Ouvre le dialogue de création de contexte documentaire
        spinalPanelManagerService.openPanel(
            "CreateDocumentaryContextDialog",
            {}
        );
    }
}

const createFileContextButton = new CreateFileContextButton();
spinalContextMenuService.registerApp(HEADERBAR, createFileContextButton);
export default createFileContextButton;
