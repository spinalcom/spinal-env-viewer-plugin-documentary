import vue from "vue";
import { CREATE_FOLDER_DIALOG_ID, DOWNLOAD_DIALOG_ID, IMPORT_FROM_DRIVE_DIALOG_ID, UPLOAD_FILE_DIALOG_ID } from "../../js/constants"

const { SpinalMountExtention } = require("spinal-env-viewer-panel-manager-service");

import CreateFolderDialog from "./createFolderDialog.vue"
import DownloadDialog from "./downloadDialog.vue"
import ImportFromDriveDialog from "./importFromDriveDialog.vue"
import UploadFileDialog from "./uploadFileDialog.vue"


const dialogs = [
    {
        name: CREATE_FOLDER_DIALOG_ID,
        vueMountComponent: vue.extend(CreateFolderDialog),
        parentContainer: document.body,
    },
    {
        name: IMPORT_FROM_DRIVE_DIALOG_ID,
        vueMountComponent: vue.extend(ImportFromDriveDialog),
        parentContainer: document.body,
    },
    {
        name: UPLOAD_FILE_DIALOG_ID,
        vueMountComponent: vue.extend(UploadFileDialog),
        parentContainer: document.body,
    },
    {
        name: DOWNLOAD_DIALOG_ID,
        vueMountComponent: vue.extend(DownloadDialog),
        parentContainer: document.body,
    },

];

for (let dialog of dialogs) {
    SpinalMountExtention.mount(dialog);
}
