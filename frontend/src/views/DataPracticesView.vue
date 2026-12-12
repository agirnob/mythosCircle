<script setup lang="ts">
import PublicLayout from '../components/public/PublicLayout.vue'
</script>
<template>
  <PublicLayout
    ><article class="public-wrap data-page">
      <p class="public-kicker">Current implementation · December 2026</p>
      <h1>Privacy &amp; data practices</h1>
      <p>
        This is an implementation disclosure, not a substitute for a formal Privacy Policy or Terms
        of Service. Those documents and a formal content-rights statement have not yet been
        published.
      </p>
      <h2>Your campaign</h2>
      <p>
        Campaign endpoints require the owner’s authenticated account. Each demo visitor receives a
        temporary copy of a sample campaign, isolated from other campaigns. Demo access expires
        after two hours and the copy is removed during scheduled cleanup. There is no shared player
        access workflow.
      </p>
      <h2>Export and deletion</h2>
      <p>
        Open your world or entity profile and use its export controls for JSON, Markdown or HTML.
        Keep a copy on your own device. In Your Worlds, choose Delete and confirm the world title to
        delete a campaign and its associated records and media. Backups may still contain earlier
        copies according to the instance operator’s backup schedule.
      </p>
      <p>
        There is no self-service account deletion screen. Contact the instance operator through the
        private feedback form for account-related requests; do not put account details in public
        repository issues. A formal deletion request and verification process still needs to be
        established.
      </p>
      <h2>AI processing</h2>
      <p>
        Generation uses relevant world information and the instance’s configured model provider.
        Operator settings support local/OpenAI-compatible endpoints and external providers including
        Gemini and OpenRouter. The repository does not establish a universal no-training promise or
        provider retention policy. Ask your instance operator which provider is active before
        submitting sensitive material. Ask the World in the demo returns a prewritten proposal
        without contacting a model.
      </p>
      <h2>Optional analytics</h2>
      <p>
        Analytics is off until you allow it and honors the browser’s Do Not Track preference.
        Allowing it creates a random visitor token in local storage and records fixed feature
        events, timestamps, whether the app reports an authenticated session, and campaign-source
        tags such as utm_source, utm_medium and utm_campaign. Use only non-personal campaign tags.
        No account ID, email, campaign lore, AI prompt, generated content, or full page URL is sent
        in these events.
      </p>
      <p>
        Analytics records expire after 90 days. You can stop future collection and remove the local
        token through Analytics preferences in the footer. Existing pseudonymous records expire
        through scheduled cleanup. IP addresses are used transiently for rate limiting;
        infrastructure access logs are managed separately by the instance operator.
      </p>
      <h2>Setup requests and feedback</h2>
      <p>
        Messages are visible only through administrator-authorized endpoints. Setup applications ask
        for contact details and a short campaign overview, not campaign files. Contact is optional
        for feedback. Submission requires consent; records expire after 30 days. No private campaign
        materials are uploaded or processed by these forms.
      </p>
      <h2>Authentication and hosting</h2>
      <p>
        Passwords are hashed with Argon2id. Sessions use HttpOnly, SameSite cookies; production must
        enable Secure cookies over HTTPS. Deployment and backup instructions are available in the
        repository for self-operated instances. No open-source license file was found; source
        availability does not establish usage rights.
      </p>
      <h2>If the service becomes unavailable</h2>
      <p>
        No service continuity guarantee has been published. Export regularly. Readable exports let
        you keep your notes, but there is currently no general campaign re-import workflow.
      </p>
      <p>
        <a href="https://github.com/agirnob/mythosCircle"
          >Repository and deployment documentation ↗</a
        >
        · <RouterLink to="/#feedback">Private feedback form</RouterLink>
      </p>
    </article></PublicLayout
  >
</template>
