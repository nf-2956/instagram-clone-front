import {
  PiBookmarkSimple,
  PiBookmarkSimpleFill,
  PiChatCircle,
  PiChatCircleFill,
  PiDotsThreeBold,
  PiHeart,
  PiHeartFill,
  PiPaperPlaneTilt,
  PiRepeatBold,
} from 'react-icons/pi';

const formatCount = (value) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${value ?? 0}`;
};

const ActionButton = ({ icon: Icon, label, count, active = false, activeClass = '', pressed, iconClassName = '', onClick }) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={pressed}
    onClick={onClick}
    className="group flex flex-col items-center gap-1 text-white transition active:scale-90"
  >
    <span
      className={`grid h-12 w-12 place-items-center rounded-full backdrop-blur-md transition-colors ${
        active ? activeClass : 'bg-white/10 group-hover:bg-white/20'
      }`}
    >
      <Icon size={26} className={iconClassName} />
    </span>
    {count !== undefined && <span className="text-xs font-semibold tabular-nums leading-none drop-shadow">{formatCount(count)}</span>}
  </button>
);

// Right-hand column of a reel: like, comments, repost (to profile), send (story / link), save, more
const ReelActions = ({
  counts,
  liked,
  saved,
  reposted,
  commentsOpen,
  onToggleLike,
  onToggleSave,
  onToggleRepost,
  onToggleComments,
  onShare,
  onMore,
}) => (
  <div className="flex shrink-0 flex-col items-center gap-3.5 pb-1">
    <ActionButton
      icon={liked ? PiHeartFill : PiHeart}
      label={liked ? 'Like bekor qilish' : 'Like'}
      count={counts.likes}
      active={liked}
      activeClass="bg-white/10 text-error"
      pressed={liked}
      iconClassName={liked ? 'like-pop text-error' : ''}
      onClick={onToggleLike}
    />
    <ActionButton
      icon={commentsOpen ? PiChatCircleFill : PiChatCircle}
      label="Izohlar"
      count={counts.comments}
      active={commentsOpen}
      activeClass="bg-white/25"
      pressed={commentsOpen}
      onClick={onToggleComments}
    />
    <ActionButton
      icon={PiRepeatBold}
      label={reposted ? 'Repostni bekor qilish' : 'Profilga repost'}
      count={counts.reposts}
      active={reposted}
      activeClass="bg-primary text-primary-content"
      pressed={reposted}
      iconClassName={reposted ? 'repost-pop' : ''}
      onClick={onToggleRepost}
    />
    <ActionButton icon={PiPaperPlaneTilt} label="Jo‘natish" onClick={onShare} />
    <ActionButton
      icon={saved ? PiBookmarkSimpleFill : PiBookmarkSimple}
      label={saved ? 'Saqlanganlardan olib tashlash' : 'Saqlash'}
      count={counts.saves}
      active={saved}
      activeClass="bg-white text-black"
      pressed={saved}
      iconClassName={saved ? 'like-pop' : ''}
      onClick={onToggleSave}
    />
    {onMore && <ActionButton icon={PiDotsThreeBold} label="Boshqa amallar" onClick={onMore} />}
  </div>
);

export default ReelActions;
