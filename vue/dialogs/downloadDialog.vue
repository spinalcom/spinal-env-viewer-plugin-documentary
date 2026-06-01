<template>
    <md-dialog :md-active.sync="showDialog" @md-closed="closeDialog(false)">
        <md-dialog-title class="dialogTitle">Download file(s)</md-dialog-title>

        <md-dialog-content class="dialogContainer">
            <div class="container">

                <md-empty-state v-if="!displayFileVersionList" :md-icon="getIcon" :md-label="getLabel"
                    :md-description="getDescription">
                    <md-button class="md-primary md-raised" v-if="isError" @click="retry">
                        {{ getButtonLabel }}
                    </md-button>
                </md-empty-state>

                <md-list v-else class="fileList">
                    <md-list-item v-for="(version, index) in versions" :key="index">
                        <span>{{ getFileVersionName(version, index) }}</span>

                        <md-button class="md-icon-button md-list-action" @click="downloadFileVersion(version)">
                            <md-icon class="md-primary">file_download</md-icon>
                        </md-button>
                    </md-list-item>
                </md-list>
            </div>

        </md-dialog-content>

        <md-dialog-actions>
            <md-button class="md-primary" @click="closeDialog(false)">Close</md-button>
            <!-- <md-button class="md-primary" @click="downloadAll" :disabled="disableDownloadAllBtn">Download
                all</md-button> -->
        </md-dialog-actions>
    </md-dialog>
</template>

<script>
import { serviceDocumentation } from "spinal-env-viewer-plugin-documentation-service";
import { DOWNLOAD_DIALOG_ID, STATES } from "../../js/constants";
import StateComponent from "./StateComponent.vue";
import JSZip from "jszip";
import { DIRECTORY_NODE_TYPE } from "spinal-env-viewer-plugin-documentation-service";


export default {
    name: DOWNLOAD_DIALOG_ID,
    props: ["onFinised"],
    components: {
        StateComponent
    },
    data() {
        return {
            selectedNode: null,
            showDialog: true,
            files: [],
            state: STATES.loaded,
            versions: []
        };
    },
    methods: {
        async opened(option) {
            try {
                this.state = STATES.loading;
                this.selectedNode = option.selectedNode;

                await this.init();

            } catch (error) {
                console.error("Error loading downloadable files:", error);
                this.state = STATES.error;
            }
        },

        async init() {

            // Check if the selected node is a directory
            // If it's a directory, we will download all files in it as a zip
            if (this.selectedNode.getType().get() === DIRECTORY_NODE_TYPE) {
                await this.downloadFolder();
                this.state = STATES.success;
                return;
            }


            // If it's a file, we will get all its versions and let the user choose which one to download
            this.versions = await serviceDocumentation.getAllFileVersions(this.selectedNode);

            // If there is only one version, we will download it directly
            if (this.versions.length === 1) {
                this.state = STATES.loading;
                await this.downloadFileVersion(this.versions[0]);
                this.state = STATES.success;
                return;
            }

            // if there are multiple versions, we will show the list of versions to the user
            this.state = STATES.fileVersionList;
        },

        async downloadFolder() {
            const files = await serviceDocumentation.getFilesInTreeAsBuffer(this.selectedNode) || [];

            if (!files.length) {
                this.state = STATES.empty;
                return;
            }

            this.files = files;
            await this.downloadAll(files);
        },

        removed() {
            this.showDialog = false;
        },

        getFileName(file) {
            return file?.name || "spinalcom_file";
        },

        async downloadFileVersion(fileVersion) {
            const buffer = await fileVersion.getAsBuffer();
            console.log("buffer", buffer);
            if (!buffer) throw new Error("File version does not contain a valid buffer");
            const name = `${this.selectedNode.getName().get()} (${this.getFileVersionName(fileVersion)})`;

            const blob = this.normalizeBuffer(buffer);
            if (!blob) throw new Error("Unable to normalize file buffer for download");

            return this.triggerBrowserDownload(blob, name);
        },

        getFileVersionName(fileVersion) {
            // return `${this.selectedNode.getName().get()} (${fileVersion.version.get()})`;
            return `Version : ${fileVersion.version.get()}`;
        },

        normalizeBuffer(file) {
            const data = file?.buffer || file?.data || file?.blob || file;

            if (data instanceof Blob) return data;
            if (data instanceof ArrayBuffer) return new Blob([data], { type: file?.type || "application/octet-stream" });
            if (ArrayBuffer.isView(data)) return new Blob([data], { type: file?.type || "application/octet-stream" });
            if (typeof data === "string") return new Blob([data], { type: file?.type || "text/plain" });

            return null;
        },

        triggerBrowserDownload(blob, filename) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        },

        downloadFile(file) {
            const blob = this.normalizeBuffer(file);
            if (!blob) return;

            this.triggerBrowserDownload(blob, this.getFileName(file));
        },

        async retry() {
            try {
                this.state = STATES.loading;
                await this.downloadAll();
                this.state = STATES.success;
            } catch (error) {
                console.error("Error downloading files:", error);
                this.state = STATES.error;
            }
        },

        async downloadAll(files = this.files) {
            if (files.length === 1) {
                this.downloadFile(files[0]);
                return;
            }

            await this.downloadFilesAsZip(files);
        },

        async downloadFilesAsZip(files) {
            const zip = new JSZip();
            let zipName = this.getRootFolderName(files);


            for (const file of files) {

                if (!zipName || zipName.startsWith(file.path)) zipName = file.name;

                const blob = this.normalizeBuffer(file);
                if (!blob) continue;

                zip.file(file.path, blob);
            }

            const content = await zip.generateAsync({ type: "blob" });
            this.triggerBrowserDownload(content, `${zipName}.zip`);

        },

        getRootFolderName(files) {
            const paths = files.map(file => file.path || file.name || "file");

            const commonPrefix = paths.reduce((prefix, path) => {
                while (!path.startsWith(prefix)) {
                    prefix = prefix.slice(0, -1);
                    if (!prefix) return "";
                }
                return prefix;
            }, paths[0]);

            return commonPrefix.split("/").filter(Boolean).shift() || "download";
        },

        closeDialog(closeResult) {
            if (typeof this.onFinised === "function") {
                this.onFinised(closeResult);
            }
        }
    },
    computed: {
        displayFileVersionList() {
            return this.state === STATES.fileVersionList;
        },

        disableDownloadAllBtn() {
            return !this.isLoaded || this.files.length === 0;
        },
        isLoaded() {
            return this.state === STATES.loaded || this.state === STATES.error || this.state === STATES.empty;
        },
        isSuccess() {
            return this.state === STATES.success;
        },
        isError() {
            return this.state === STATES.error;
        },
        isLoading() {
            return this.state === STATES.loading;
        },
        getIcon() {
            if (this.isError) return "error_outline";
            if (this.isSuccess) return "check_circle_outline";
            if (this.isLoading) return "hourglass_empty";
            if (this.state === STATES.empty) return "inbox";

            return "devices_other";
        },
        getLabel() {
            if (this.isError) return "Error downloading files";
            if (this.isSuccess) return "Files downloaded successfully";
            if (this.isLoading) return "Loading files...";
            if (this.state === STATES.empty) return "No files available for download";

            return "Click the button below to download your files";
        },
        getDescription() {
            if (this.isError) return "There was an error while downloading the files. Please try again.";
            if (this.isSuccess) return "All files have been downloaded successfully.";
            if (this.isLoading) return "Please wait while we load the files available for download.";
            if (this.state === STATES.empty) return "There are no files available for download.";

            return "You can download all available files by clicking the button below.";
        },
        getButtonLabel() {
            if (this.isError) return "Retry";
            if (this.isSuccess) return "Download again";
            if (this.isLoading) return "Loading...";

            return "Download files";
        }
    }
};
</script>

<style scoped>
.dialogTitle {
    width: 100%;
    text-align: center;
}

.dialogContainer {
    width: 500px !important;
    height: 400px !important;
}

.container {
    width: 100%;
    height: 100%;
}

/* .fileList {
    width: 100%;
    height: 100%;
    overflow-y: auto;
} */

.emptyState {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
}
</style>
