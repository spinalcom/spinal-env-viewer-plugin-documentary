import vue from "vue";
import { CREATE_FOLDER_DIALOG_ID, DOWNLOAD_DIALOG_ID, IMPORT_FROM_DRIVE_DIALOG_ID, LINK_DOCUMENT_DIALOG_ID, UPLOAD_FILE_DIALOG_ID, UPDATE_FILE_VERSION_DIALOG_ID, CREATE_DOCUMENTARY_CONTEXT_DIALOG_ID } from "../../js/constants"


const { SpinalMountExtention } = require("spinal-env-viewer-panel-manager-service");


import CreateFolderDialog from "./createFolderDialog.vue"
import DownloadDialog from "./downloadDialog.vue"
import ImportFromDriveDialog from "./importFromDriveDialog.vue"
import LinkDocumentDialog from "./linkDocumentDialog.vue"
import UploadFileDialog from "./uploadFileDialog.vue"
import UpdateFileVersionDialog from "./updateFileVersionDialog.vue"
import CreateDocumentaryContextDialog from "./createDocumentaryContextDialog.vue"


const dialogs = [
    {
        name: CREATE_DOCUMENTARY_CONTEXT_DIALOG_ID,
        vueMountComponent: vue.extend(CreateDocumentaryContextDialog),
        parentContainer: document.body,
    },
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
        name: UPDATE_FILE_VERSION_DIALOG_ID,
        vueMountComponent: vue.extend(UpdateFileVersionDialog),
        parentContainer: document.body,
    },
    {
        name: DOWNLOAD_DIALOG_ID,
        vueMountComponent: vue.extend(DownloadDialog),
        parentContainer: document.body,
    },
    {
        name: LINK_DOCUMENT_DIALOG_ID,
        vueMountComponent: vue.extend(LinkDocumentDialog),
        parentContainer: document.body,
    },

];

for (let dialog of dialogs) {
    SpinalMountExtention.mount(dialog);
}
