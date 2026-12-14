pluginManagement {
    repositories {
        // The plugin portal alone can intermittently fail to serve plugin dependencies
        // (seen in CI); Maven Central is the canonical source for most of them.
        gradlePluginPortal()
        mavenCentral()
    }
}

rootProject.name = "brex-interview-playground"
