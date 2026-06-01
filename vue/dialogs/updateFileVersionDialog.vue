<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)" class="update-file-version-dialog">
        <md-dialog-title class="dialogTitle">{{ dialogTitle }}</md-dialog-title>

        <md-dialog-content class="dialogContainer">
            <div class="dropzone_container" v-if="isLoaded">
                <md-field class="version-field">
                    <label>Version name</label>
                    <md-input v-model="versionName" placeholder="e.g. v2.0.0"></md-input>
                </md-field>

                <div class="upload_zone">
                    <form enctype="multipart/form-data" novalidate>
                        <div class="dropbox">
                            <input ref="fileInput" type="file" class="input-file"
                                @change="fileChange($event.target.files)">
                            <p>
                                <span class="file_selected" v-if="file">Selected file: <br /> {{ file.name }}</span>
                                <span v-else>Drag your updated file here to begin<br> or click to browse</span>
                            </p>
                        </div>
                    </form>
                </div>

                <!-- <md-list class="fileList">
                    <md-list-item v-if="file">
                        {{ file.name }}

                        <md-button class="md-icon-button md-list-action" @click="removeFile">
                            <md-icon class="md-accent">remove_circle_outline</md-icon>
                        </md-button>
                    </md-list-item>
                </md-list> -->
            </div>

            <div class="container" v-else>
                <StateComponent :state="state" />
            </div>
        </md-dialog-content>

        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Close</md-button>

            <md-button class="md-primary" @click="updateVersion" :disabled="disableUpdateBtn">Update</md-button>
        </md-dialog-actions>
    </md-dialog>
</template>

<script>
import { serviceDocumentation } from "spinal-env-viewer-plugin-documentation-service";

import { UPDATE_FILE_VERSION_DIALOG_ID, STATES } from "../../js/constants";
import StateComponent from "./StateComponent.vue";

export default {
    name: UPDATE_FILE_VERSION_DIALOG_ID,
    props: ["onFinised"],
    components: {
        StateComponent,
    },
    data() {
        return {
            selectedNode: null,
            context: null,
            showDialog: true,
            file: null,
            versionName: "",
            state: STATES.loaded,
        };
    },
    methods: {
        opened(option) {
            this.state = STATES.loading;
            this.selectedNode = option.selectedNode;
            this.context = option.context;
            this.file = null;
            this.versionName = "";
            this.state = STATES.loaded;
        },

        async updateVersion() {
            try {
                this.state = STATES.loading;
                await serviceDocumentation.updateFileVersion(this.selectedNode, this.file, this.versionName);
                this.state = STATES.success;
            } catch (error) {
                console.error("Error updating file version:", error);
                this.state = STATES.error;
            }
        },

        removed() {
            this.showDialog = false;
        },

        fileChange(files) {
            if (!files || files.length === 0) {
                this.file = null;
                return;
            }

            this.file = files.item ? files.item(0) : files[0];
        },

        removeFile() {
            this.file = null;
            if (this.$refs.fileInput) this.$refs.fileInput.value = "";
        },

        closeDialog(closeResult) {
            if (typeof this.onFinised === "function") {
                this.onFinised(closeResult);
            }
        },
    },
    computed: {
        dialogTitle() {
            return this.selectedNode && this.selectedNode.info && this.selectedNode.info.name
                ? `Update file version - ${this.selectedNode.info.name.get()}`
                : "Update file version";
        },

        disableUpdateBtn() {
            return !this.file || !this.versionName.trim() || this.state !== STATES.loaded;
        },

        isLoaded() {
            return this.state === STATES.loaded;
        },
    },
};
</script>

<style scoped lang="scss">
.update-file-version-dialog {
    width: 500px;
    height: 500px;
}

.dialogTitle {
    width: 100%;
    text-align: center;
}

.dialogContainer {
    width: 100% !important;
    height: 100% !important;
}

.dropzone_container {
    width: 100%;
    height: 100%;
}

.version-field {
    width: 100%;
    height: 50px;
}

.upload_zone {
    width: 100%;
    height: calc(100% - 50px);
    display: flex;
    align-items: center;
    justify-content: center;
    outline: 2px dashed grey;
    outline-offset: -10px;
    color: dimgray;
    position: relative;
    padding: 10px 10px;
    cursor: pointer;
}

.upload_zone .file_selected {
    color: #4a90e2;
}

// .fileList {
//     width: 100%;
//     height: 195px;
//     margin-top: 5px;
//     overflow-y: auto;
// }

.input-file {
    opacity: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
    position: absolute;
    top: 0;
    left: 0;
}

.dropbox p {
    font-size: 1.2em;
    text-align: center;
    padding: 50px 0;
}
</style>