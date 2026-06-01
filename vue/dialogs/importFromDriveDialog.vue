<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)">
        <md-dialog-title class="dialogTitle">Import from SpinalDrive</md-dialog-title>

        <md-dialog-content class="dialogContainer">
            <div class="fileslist" v-if="isLoaded">

                <v-treeview :items="tree" activatable dark transition :open.sync="open" :load-children="getChildren"
                    color="primary" :active.sync="active" @update:active="selectStartFile">
                    <template v-slot:prepend="{ item }">
                        <v-icon> {{ getIcon(item) }} </v-icon>
                    </template>
                </v-treeview>

            </div>

            <StateComponent v-else :state="state" />

        </md-dialog-content>

        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Close</md-button>

            <md-button class="md-primary" @click="importFromDrive" :disabled="disableImportBtn">Import</md-button>
        </md-dialog-actions>
    </md-dialog>
</template>

<script>
import { Directory } from 'spinal-core-connectorjs';
import { IMPORT_FROM_DRIVE_DIALOG_ID, STATES } from "../../js/constants"
import StateComponent from "./StateComponent"
import { serviceDocumentation } from 'spinal-env-viewer-plugin-documentation-service';

export default {
    name: IMPORT_FROM_DRIVE_DIALOG_ID,
    props: ["onFinised"],
    components: {
        StateComponent
    },
    data() {

        return {
            showDialog: true,
            context: null,
            selectedNode: null,
            startFileSelected: null,
            state: STATES.loaded,
            tree: [],
            open: [],
            active: []
        };
    },

    methods: {
        async opened(option) {
            try {
                this.state = STATES.loading;
                this.selectedNode = option.selectedNode;
                this.context = option.context;
                const username = this._getUsername();
                const startPath = `/__users__/${username}`;

                this.tree = await this._loadSpinalDriveFiles(startPath);

                this.state = STATES.loaded;
            } catch (error) {
                this.state = STATES.error;
            }

        },

        removed() {
            this.showDialog = false;
        },

        async importFromDrive() {
            try {
                this.state = STATES.loading;
                if (!this.startFileSelected) throw new Error("No file selected");

                await serviceDocumentation.importFilesFromSpinalDrive(this.context, this.selectedNode, this.startFileSelected);

                this.state = STATES.success;
                setTimeout(() => this.closeDialog(true), 1000);
            } catch (error) {
                this.state = STATES.error;
            }

        },

        getIcon(item) {
            if (item.type == "Directory") return "folder";
            return "insert_drive_file";
        },

        async _loadSpinalDriveFiles(folderPath) {

            const userDirectory = await window.spinal.spinalSystem.load(folderPath);

            if (!(userDirectory instanceof Directory)) return [userDirectory];

            const res = [];

            for (let index = 0; index < userDirectory.length; index++) {
                const element = userDirectory[index];
                res.push(this._formatElement(element, folderPath));
            }

            return res;
        },

        async getChildren(item) {
            const children = await this._loadSpinalDriveFiles(item.path);
            item.children = children;

            return children;
        },

        _getUsername() {
            const data = window.spinal.spinalSystem.getUser();

            if (data) {
                return data.username;
            }

            return "admin";
        },

        _formatElement(element, folderPath) {
            if (folderPath.endsWith("/")) folderPath = folderPath.slice(0, -1);

            const type = element._info.model_type.get();
            return {
                id: element._server_id,
                name: element.name.get(),
                type: type,
                model: element,
                path: `${folderPath}/${element.name.get()}`,
                ...(type === "Directory" && { children: [] })
            }
        },

        closeDialog(closeResult) {
            if (typeof this.onFinised === "function") {
                this.onFinised(closeResult);
            }
        },

        selectStartFile(actives) {
            const activeId = actives[0];
            this.startFileSelected = window.FileSystem._objects[activeId];
        },

    },
    computed: {
        isLoaded() {
            return this.state === STATES.loaded;
        },

        disableImportBtn() {
            return !this.isLoaded || !this.startFileSelected
        }
    },

}
</script>

<style scoped>
.dialogTitle {
    text-align: center;
}

.dialogContainer {
    width: 500px !important;
    height: 500px !important;
}

.fileslist {
    width: 100%;
    height: 100%;
    overflow-y: auto;
}
</style>

<style>
.dialogContainer .v-treeview-node__root {
    height: 40px;
}

.dialogContainer .v-treeview-node__root:hover {
    cursor: pointer;
}
</style>