<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)">
        <md-dialog-title class="dialogTitle">Create Directory</md-dialog-title>

        <md-dialog-content class="dialogContainer">
            <div v-if="isLoaded">
                <md-field>
                    <label>directory name</label>
                    <md-input v-model="folderName"></md-input>
                </md-field>
            </div>

            <StateComponent v-else :state="state"></StateComponent>


            <!-- <div class="stateText" v-if="isError">
                <label>Error creating directory</label>
            </div>

            <div class="stateText" v-else-if="isLoading">
                <md-progress-spinner md-mode="indeterminate"></md-progress-spinner>
            </div>

            <div class="stateText" v-if="isSuccess">
                <label>Directory created successfully</label>
            </div> -->
        </md-dialog-content>

        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Close</md-button>

            <md-button class="md-primary" @click="createFolder" :disabled="disableCreateBtn">Create</md-button>
        </md-dialog-actions>
    </md-dialog>
</template>

<script>

import { CREATE_FOLDER_DIALOG_ID, STATES } from "../../js/constants";
import { serviceDocumentation } from "spinal-env-viewer-plugin-documentation-service";
import StateComponent from "./StateComponent.vue";
import { set } from "lodash";

export default {
    name: CREATE_FOLDER_DIALOG_ID,
    props: ["onFinised"],
    components: {
        StateComponent
    },
    data() {
        return {
            showDialog: true,
            selectedNode: null,
            context: null,
            folderName: "",
            state: STATES.loaded
        };
    },
    methods: {
        opened(option) {
            this.state = STATES.loading;

            this.selectedNode = option.selectedNode;
            this.context = option.context;
            this.folderName = "";

            this.state = STATES.loaded;
        },

        async createFolder() {
            this.state = STATES.loading;
            try {
                await serviceDocumentation.addDirectoryToNodeInContext(this.selectedNode, this.folderName, this.context);
                this.state = STATES.success;
                setTimeout(() => this.closeDialog(true), 1000);
            } catch (error) {
                console.error("Error creating directory:", error);
                this.state = STATES.error;
            }
        },

        removed(closed) {
            this.showDialog = false;
        },

        closeDialog(closeResult) {
            if (typeof this.onFinised === "function") {
                this.onFinised(closeResult);
            }
        }
    },
    computed: {
        disableCreateBtn() {
            return this.folderName.trim().length === 0 || this.state !== STATES.loaded;
        },
        isLoaded() {
            return this.state === STATES.loaded;
        },
        isLoading() {
            return this.state === STATES.loading;
        },
        isError() {
            return this.state === STATES.error;
        },
        isSuccess() {
            return this.state === STATES.success;
        }
    }
}
</script>

<style scoped>
.dialogTitle,
.stateText {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>