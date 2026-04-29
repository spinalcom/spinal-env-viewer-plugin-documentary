<template>
    <div class="stateClass">
        <div class="stateText" v-if="isError">
            <md-icon class="md-accent md-size-3x">clear</md-icon>
        </div>

        <div class="stateText" v-else-if="isLoading">
            <md-progress-spinner md-mode="indeterminate"></md-progress-spinner>
        </div>

        <div class="stateText" v-else-if="isSuccess">
            <md-icon class="md-success md-size-3x">check_circle</md-icon>
        </div>
    </div>
</template>
<script>

import { STATES } from "../../js/constants"

export default {
    name: "StateComponent",
    props: ["state"],
    computed: {
        isError() {
            return this.state === STATES.error;
        },

        isLoading() {
            return this.state === STATES.loading;
        },

        isSuccess() {
            return this.state === STATES.success;
        },
    }
}
</script>

<style scoped>
.stateClass {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>