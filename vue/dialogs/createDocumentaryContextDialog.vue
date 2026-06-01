<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)">
        <md-dialog-title class="dialogTitle">Create Documentary Context</md-dialog-title>
        <md-dialog-content class="dialogContainer">
            <md-field>
                <label>Context Name</label>
                <md-input v-model="contextName"></md-input>
            </md-field>
        </md-dialog-content>
        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Cancel</md-button>
            <md-button class="md-primary" @click="createContext" :disabled="!contextName">Create</md-button>
        </md-dialog-actions>
    </md-dialog>
</template>

<script>
import { SpinalGraphService } from "spinal-env-viewer-graph-service";
import { DOCUMENTARY_CONTEXT_TYPE, CREATE_DOCUMENTARY_CONTEXT_DIALOG_ID, STATES } from "../../js/constants";

export default {
    name: CREATE_DOCUMENTARY_CONTEXT_DIALOG_ID,
    props: ["onFinised"],
    data() {
        return {
            showDialog: true,
            contextName: "",
            state: STATES.loaded
        };
    },
    methods: {
        opened() { },

        removed() {
            this.showDialog = false;
        },

        closeDialog(result) {
            if (typeof this.onFinised === "function") {
                this.onFinised(result);
            }
        },
        async createContext() {
            // Crée un contexte documentaire dans le graph
            this.state = STATES.loading;
            try {
                await SpinalGraphService.addContext(this.contextName, DOCUMENTARY_CONTEXT_TYPE);
                this.state = STATES.success;
                this.closeDialog(true);
            } catch (error) {
                this.state = STATES.error;
                console.error("Error creating context:", error);
            }
        }
    }
};
</script>

<style scoped>
.dialogContainer {
    min-width: 300px;
}

.dialogTitle {
    text-align: center;
}
</style>
