using System;
using UnityEngine;

public sealed class BirthdayAvatarController : MonoBehaviour
{
    [Serializable]
    private sealed class WebAvatarCommand
    {
        public int version;
        public string kind;
        public string phase;
        public string animationId;
        public string animationName;
        public string speech;
        public bool loop;
        public string source;
        public string cakeLayer;
        public long timestamp;
    }

    [SerializeField] private Animator avatarAnimator;
    [SerializeField] private float crossFadeDuration = 0.12f;

    public void ApplyWebCommand(string payload)
    {
        if (string.IsNullOrEmpty(payload))
        {
            return;
        }

        WebAvatarCommand command;
        try
        {
            command = JsonUtility.FromJson<WebAvatarCommand>(payload);
        }
        catch (Exception exception)
        {
            Debug.LogWarning($"[BirthdayAvatarController] Invalid payload: {exception.Message}");
            return;
        }

        if (command == null || string.IsNullOrEmpty(command.animationId))
        {
            return;
        }

        PlayAvatarAnimation(command);
        ApplyInteractionState(command);
    }

    private void PlayAvatarAnimation(WebAvatarCommand command)
    {
        if (avatarAnimator == null)
        {
            return;
        }

        avatarAnimator.SetBool("Loop", command.loop);
        avatarAnimator.SetTrigger(command.kind);

        // The web side sends anim_id from docs/action_list.json.
        // Name Animator states with the same anim_id, or replace this with a local map.
        avatarAnimator.CrossFade(command.animationId, crossFadeDuration, 0);
    }

    private void ApplyInteractionState(WebAvatarCommand command)
    {
        // Cake and candle stay in the Web layer, so Unity only controls the avatar.
        if (command.cakeLayer != "web")
        {
            return;
        }

        switch (command.kind)
        {
            case "head_touch":
                avatarAnimator?.SetTrigger("PatHead");
                break;
            case "blow_complete":
                avatarAnimator?.SetTrigger(command.source == "microphone" ? "MicBlow" : "SimBlow");
                break;
            case "reset":
                avatarAnimator?.ResetTrigger("PatHead");
                avatarAnimator?.ResetTrigger("MicBlow");
                avatarAnimator?.ResetTrigger("SimBlow");
                break;
        }
    }
}
