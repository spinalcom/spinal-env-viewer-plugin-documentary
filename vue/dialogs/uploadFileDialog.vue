<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)">
        <md-dialog-title class="dialogTitle">Upload file(s) from Local</md-dialog-title>

        <md-dialog-content class="dialogContainer">
            <div class="container" v-if="isLoaded">
                <div class="upload_zone">
                    <form enctype="multipart/form-data" novalidate>
                        <div class="dropbox">
                            <!-- webkitdirectory -->
                            <input type="file" multiple :name="uploadFieldName" class="input-file"
                                @change="filesChange($event.target.name, $event.target.files)">
                            <p>
                                Drag your file(s) here to begin<br> or click to browse
                            </p>
                        </div>
                    </form>
                </div>

                <md-list class="fileList">
                    <md-list-item v-for="file in files" :key="file.name">
                        {{ file.name }}

                        <md-button class="md-icon-button md-list-action" @click="removeFile(file)">
                            <md-icon class="md-accent">remove_circle_outline</md-icon>
                        </md-button>
                    </md-list-item>
                </md-list>
            </div>

            <div class="container" v-else>
                <StateComponent :state="state" />
            </div>

        </md-dialog-content>

        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Close</md-button>

            <md-button class="md-primary" @click="uploadFiles" :disabled="disableUploadBtn">Upload</md-button>
        </md-dialog-actions>
    </md-dialog>
</template>

<script>
import { serviceDocumentation } from 'spinal-env-viewer-plugin-documentation-service';

import { UPLOAD_FILE_DIALOG_ID, STATES } from "../../js/constants"
import StateComponent from "./StateComponent.vue"

export default {
    name: UPLOAD_FILE_DIALOG_ID,
    props: ["onFinised"],
    components: {
        StateComponent
    },
    data() {
        return {
            selectedNode: null,
            context: null,
            showDialog: true,
            files: [],
            state: STATES.loaded,
            updateVersion: false,
        };
    },
    methods: {
        opened(option) {
            this.state = STATES.loading;
            this.selectedNode = option.selectedNode;
            this.context = option.context;
            this.state = STATES.loaded;
            this.updateVersion = option.updateVersion || false;
        },

        async uploadFiles() {
            try {
                this.state = STATES.loading;
                await serviceDocumentation.addFileToNodeInContext(this.selectedNode, this.files, this.context);
                this.state = STATES.success;
            } catch (error) {
                console.error("Error uploading files:", error);
                this.state = STATES.error;
            }

        },

        removed(closed) {
            this.showDialog = false;
        },

        filesChange(name, files) {
            for (const file of files) {
                if (this.fileAlreadyExist(this.files, file)) continue;
                this.files.push(file);
            }
        },

        removeFile(file) {

            let index = this.files.findIndex((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified);

            if (index !== -1) {
                this.files.splice(index, 1);
            }
        },

        fileAlreadyExist(files, file) {
            for (const f of files) {
                if (f.name === file.name && f.size === file.size && f.lastModified === file.lastModified) {
                    return true;
                }
            }
            return false;
        },



        closeDialog(closeResult) {
            if (typeof this.onFinised === "function") {
                this.onFinised(closeResult);
            }
        }
    },
    computed: {
        disableUploadBtn() {
            return this.files.length === 0 || this.state !== STATES.loaded;
        },

        isLoaded() {
            return this.state === STATES.loaded;
        },
    }
}
</script>

<style scoped lang="scss">
.dialogTitle {
    width: 100%;
    text-align: center;
}

.container {
    width: 100%;
    height: 100%;
}

.dialogContainer {
    width: 500px !important;
    height: 500px !important;
}

.upload_zone {
    width: 100%;
    height: calc(100% - 200px);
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

.fileList {
    width: 100%;
    height: 195px;
    margin-top: 5px;
    overflow-y: auto;
}

.input-file {
    opacity: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
    background: red;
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