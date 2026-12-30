# Makes index.html from games.txt. Run: perl _build/front.pl   (in the main folder of the site)
use strict; use warnings; use utf8; binmode STDOUT, ':utf8';
my $B = 'https://samautogear-commits.github.io';
open my $f, '<:utf8', '_build/games.txt' or die; my @g;
while (<$f>) { s/[\r\n]+$//; next if /^#/ or !/\S/; my %h; @h{qw(id name line play about dl yt pics color hint)} = split /\|/, $_, -1;
  $h{play} = "/$h{id}/play.html" if $h{play} eq '='; $h{about} = "/$h{id}/" if $h{about} eq '='; $h{dl} = "/download/$h{id}/" if $h{dl} eq '=';
  $h{pics} = "/$h{id}/1.jpg,/$h{id}/2.jpg" if $h{pics} eq '='; push @g, \%h; }
sub e { my $s = shift; $s =~ s/&/&amp;/g; $s =~ s/</&lt;/g; $s =~ s/"/&quot;/g; $s }
my $n = @g; my @phone = grep { $_->{play} } @g; my @only = grep { !$_->{play} } @g; my @win = grep { $_->{play} && $_->{dl} } @g; my $np = @phone;
sub btn { my ($h, $href, $x) = @_; my $out = $href =~ /^http/ ? ' target="_blank" rel="noopener"' : ''; qq(<a class="cube" href="$href"$out><i class="u"></i><i class="n"></i><i class="w"></i><i class="e"></i><span><img src="/front/t/$h->{id}.jpg" alt="" width="400" height="250" loading="lazy"><b>) . e($h->{name}) . '</b></span></a>' }
my $left = join '', map { btn($_, $_->{play}) } @phone;
my $mid = join '', map { btn($_, $_->{dl}) } @only; my $mid2 = join '', map { btn($_, $_->{dl}) } @win;
my $stops = '';
for my $h (@g) {
  my @p = split /,/, $h->{pics}; my $ext = sub { $_[0] =~ /^http/ ? ' target="_blank" rel="noopener"' : '' };
  my $m = $h->{yt} ? qq(<button class="yt" data-yt="$h->{yt}" aria-label="Play the YouTube video of @{[e $h->{name}]}"><img src="https://i.ytimg.com/vi/$h->{yt}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"><i></i></button>)
    : '<div class="shots n' . @p . '">' . join('', map { qq(<img src="$_" alt="Picture from the game @{[e $h->{name}]}" width="640" height="360" loading="lazy">) } @p) . '</div>';
  my $r = ''; $r .= qq(<a class="b3 big fire" href="$h->{play}">Play now</a>) if $h->{play};
  $r .= qq(<a class="b3) . ($h->{play} ? '' : ' big fire') . qq(" href="$h->{dl}"@{[$ext->($h->{dl})]}>Download for Windows</a>) if $h->{dl};
  $r .= qq(<a class="more" href="$h->{about}"@{[$ext->($h->{about})]}>More about it</a>) if $h->{about};
  my $hint = e $h->{hint};
  $stops .= qq(<section class="stop" id="$h->{id}"><div class="toy" data-toy="$h->{id}" role="button" tabindex="0" aria-label="$hint"><span class="hint">$hint</span></div><div class="in"><h2>@{[e $h->{name}]}</h2><p>@{[e $h->{line}]}</p><p class="row">$r</p>$m</div></section>\n);
}
my @prog = (['Read It Big','read-it-big'],['Who Sits Where','who-sits-where'],['Job Ticket','job-ticket'],['Label Bench','label-bench'],['Cut Once Plan','cut-planner'],['Puzzle Bench','puzzle-bench'],['Picture Day','picture-day'],['Photo Shelf','photo-shelf'],['Next Service','next-service'],['Bought and Sold','bought-and-sold'],['Stream Screens','stream-screens'],['Curtain Order','curtain-order'],['Shift Bench','shift-bench']);
my @drop = (
  ['Small programs', '#2f8fc4', ['All programs','/programs/'], map { [$_->[0], "/programs/$_->[1]/"] } @prog],
  ['Things to wear', '#d2432f', ['T-shirts','/shirts/'],['Hats','/hats/'],['Socks','/socks/'],['Shoes','/shoes/']],
  ['Books and parties', '#5a9a3f', ['Animals to color','/coloring-book/'],['Dinosaurs to color','/dinosaur-coloring-book/'],['Trucks to color','/truck-coloring-book/'],['Bible verses to color','/bible-coloring-book/'],['Word search','/word-search-book/'],['Dinosaur party','/dinosaur-party/'],['Truck party','/truck-party/'],['Animal party','/animal-party/'],['Valentine cards','/valentine-cards/'],['Free pages to print','/free-coloring-pages/']],
  ['For game makers', '#c98a2b', ['All packs','/game-assets/'],['Alien monsters','/alien-models/'],['Animated people','/animated-people/'],['Animated animals','/animated-animals/'],['Nature','/nature/'],['Food','/food-models/'],['Home','/home-models/'],['Town','/town-models/'],['Space','/space-models/'],['Dungeon','/dungeon/'],['Surfaces','/surfaces/'],['Skies','/skies/'],['Effects','/effects/'],['Menus','/game-menus/'],['Icons','/game-icons/'],['Sci-fi sounds','/sounds/'],['Fantasy sounds','/fantasy-sounds/'],['Horror sounds','/horror-sounds/']],
  ['And more', '#7a6fd0', ['Get a game for $1','/get-a-game/'],['Websites for small shops','/small-shop-websites/'],['Sound maker','/sound-maker/'],['Texture maker','/texture-maker/'],['Sky maker','/sky-maker/'],['Godot guides','/guides/'],['Walk to your address','/visit/'],['All downloads','/download/'],['Our games on itch.io','https://lanternrocket.itch.io/']]);
my $drop = ''; for my $d (@drop) { my ($t, $c, @l) = @$d; $drop .= qq(<div class="slab"><h3>$t</h3>) . join('', map { qq(<a href="$_->[1]") . ($_->[1] =~ /^http/ ? ' target="_blank" rel="noopener"' : '') . '>' . e($_->[0]) . '</a>' } @l) . '</div>'; }
my $ld = join ',', map { sprintf '{"@type":"ListItem","position":%d,"name":"%s","url":"%s"}', $_ + 1, $g[$_]{name}, ($g[$_]{about} =~ /^http/ ? $g[$_]{about} : $B . $g[$_]{about}) } 0 .. $#g;
my $opt = join '', map { '<option>' . e($_->{name}) . '</option>' } @g;
my $desc = "$n free 3D games. Play $np of them right in your browser, on a computer, an iPhone or an Android phone. Get the big ones for Windows.";
open my $t, '<:utf8', '_build/front.html' or die; local $/; my $h = <$t>;
my %v = (left => $left, mid => $mid, mid2 => $mid2, stops => $stops, drop => $drop, ld => $ld, opt => $opt, desc => $desc, n => $n, np => $np);
$h =~ s{\{\{(\w+)\}\}}{$v{$1} // die "no $1"}ge; open my $o, '>:utf8', 'index.html' or die; print $o $h; print "index.html: $n games, $np in the browser, ", scalar(grep { $_->{yt} } @g), " with a video\n";
